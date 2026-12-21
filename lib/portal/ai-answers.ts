import type { DraftPassage } from "./pdf-import";

/**
 * Works out the answers of an imported Reading test from its own passages, with Google Gemini.
 * Needs GEMINI_API_KEY in the server environment (Vercel → Settings → Environment Variables).
 * Each passage is sent separately (in parallel) so a full test finishes well inside the time limit.
 */
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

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

async function askGemini(prompt: string): Promise<{ number: number; answer: string }[]> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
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
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (res.status === 400 && /API key/i.test(body)) throw new Error("The Gemini API key is not valid.");
    if (res.status === 403) throw new Error("The Gemini API key is not allowed to use this model.");
    if (res.status === 429) throw new Error("Gemini limit reached for now. Try again in a minute.");
    throw new Error(`Gemini error ${res.status}.`);
  }
  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.map((x: { text?: string }) => x.text ?? "").join("") ?? "";
  const parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  return Array.isArray(parsed?.answers) ? parsed.answers : [];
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
