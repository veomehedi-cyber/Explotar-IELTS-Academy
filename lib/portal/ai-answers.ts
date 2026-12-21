import type { DraftPassage } from "./pdf-import";

/**
 * Works out the answers of an imported Reading test from its own passages, with Google Gemini.
 * Needs GEMINI_API_KEY in the server environment (Vercel → Settings → Environment Variables).
 * Each passage is sent separately (in parallel) so a full test finishes well inside the time limit.
 */
const API = "https://generativelanguage.googleapis.com/v1beta";
const key = () => process.env.GEMINI_API_KEY ?? "";
let chosen: string | null = process.env.GEMINI_MODEL || null;
let ranked: string[] = [];

/** Picks the newest available "flash" model (fast and cheap), so retired model names never break this. */
async function pickModel(): Promise<string> {
  if (chosen) return chosen;
  const res = await fetch(`${API}/models?pageSize=200`, { headers: { "x-goog-api-key": key() }, cache: "no-store" });
  if (!res.ok) throw new Error(res.status === 400 || res.status === 403 ? "The Gemini API key is not valid." : `Gemini error ${res.status}.`);
  const { models = [] } = (await res.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
  const names = models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((n) => /^gemini-[\d.]+-flash/.test(n) && !/(lite|image|tts|audio|live|thinking|exp|preview)/.test(n));
  const ver = (n: string) => parseFloat(n.match(/^gemini-([\d.]+)/)?.[1] ?? "0");
  names.sort((a, b) => ver(b) - ver(a) || a.length - b.length);
  const anyFlash = models.map((m) => m.name.replace(/^models\//, "")).filter((n) => n.includes("flash") && models.find((m) => m.name.endsWith(n))?.supportedGenerationMethods?.includes("generateContent"));
  ranked = Array.from(new Set([...names, ...anyFlash])).slice(0, 4);
  chosen = ranked[0] ?? null;
  if (!chosen) throw new Error("No Gemini model is available for this key.");
  return chosen;
}
export const currentModel = () => chosen;

export const aiAnswersReady = () => Boolean(process.env.GEMINI_API_KEY);

const RULES = `You are an IELTS Academic Reading examiner. Answer every question ONLY from the passage given.
Answer format, exactly:
- tfng: TRUE, FALSE or NOT GIVEN.  ynng: YES, NO or NOT GIVEN.
- Questions with options (mcq_single, matching, heading_matching, map_labelling): the option id only, exactly as listed (e.g. "C" or "iv").
- mcq_multiple: the option ids separated by commas (e.g. "B, D").
- Gap fill, sentence/summary completion, short answer: copy the exact words from the passage, obeying the word limit in the instructions
  (e.g. "NO MORE THAN TWO WORDS"). If a spelling variant is equally right, give both separated by " / ".
Return JSON only.`;

function passagePrompt(p: DraftPassage): string {
  const paras = p.paragraphs.map((t, i) => `[${i + 1}] ${t}`).join("\n");
  let lastGroup = "";
  const qs = p.questions.filter((q) => q.type !== "speaking_question").map((q) => {
    const head = q.group && q.group !== lastGroup ? `\n# ${q.group}\n` : "";
    lastGroup = q.group;
    const opts = q.options.length ? `\n   options: ${q.options.map((o) => `${o.id}) ${o.label}`).join(" | ")}` : "";
    return `${head}${q.number}. (${q.type}) ${q.prompt}${opts}`;
  }).join("\n");
  return `${RULES}\n\nPASSAGE ${p.part}: ${p.title}\n${paras}\n\nQUESTIONS\n${qs}`;
}

// Ask for little "thinking" (much faster); dropped automatically if a model does not accept it.
let lowThinking = true;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One call; busy (429/5xx) → short pause and retry, then the next available model. */
async function askGemini(prompt: string): Promise<{ number: number; answer: string }[]> {
  await pickModel();
  const models = Array.from(new Set([chosen!, ...ranked])).slice(0, 3);
  let last = "Gemini did not answer.";
  const deadline = Date.now() + 55000; // one passage per request, inside the 60 s function limit
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (Date.now() > deadline - 5000) throw new Error(last);
      let res: Response;
      try {
        res = await fetch(`${API}/models/${model}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key() },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              ...(lowThinking ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
              temperature: 0,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: { answers: { type: "ARRAY", items: { type: "OBJECT", properties: { number: { type: "INTEGER" }, answer: { type: "STRING" } }, required: ["number", "answer"] } } },
                required: ["answers"],
              },
            },
          }),
          cache: "no-store",
          signal: AbortSignal.timeout(Math.max(5000, deadline - Date.now())),
        });
      } catch {
        last = "Gemini took too long."; continue;
      }
      if (res.ok) {
        const data = await res.json();
        const text: string = data?.candidates?.[0]?.content?.parts?.map((x: { text?: string }) => x.text ?? "").join("") ?? "";
        const parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
        chosen = model;
        return Array.isArray(parsed?.answers) ? parsed.answers : [];
      }
      const body = await res.text().catch(() => "");
      if (res.status === 400 && lowThinking && /thinking/i.test(body)) { lowThinking = false; attempt--; continue; }
      if (res.status === 400 && /API key/i.test(body)) throw new Error("The Gemini API key is not valid.");
      if (res.status === 403) throw new Error("The Gemini API key is not allowed to use Gemini.");
      last = res.status === 429 ? "Gemini limit reached for now. Try again in a minute." : res.status >= 500 ? "Gemini is busy right now. Press “Find again” in a moment." : `Gemini error ${res.status}.`;
      if (res.status === 404) break; // try the next model
      if (res.status !== 429 && res.status < 500) throw new Error(last);
      await wait(1500 * (attempt + 1));
    }
  }
  throw new Error(last);
}

/** number → answer, for every question Gemini could answer. */
export async function generateAnswers(passages: DraftPassage[]): Promise<Record<number, string>> {
  const results = await Promise.all(passages.filter((p) => p.questions.length).map((p) => askGemini(passagePrompt(p))));
  const out: Record<number, string> = {};
  for (const list of results) for (const a of list) {
    const n = Number(a?.number), v = String(a?.answer ?? "").trim();
    if (Number.isInteger(n) && v) out[n] = v.slice(0, 200);
  }
  return out;
}
