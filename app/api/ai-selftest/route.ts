import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { aiAnswersReady, currentModel, generateAnswers } from "@/lib/portal/ai-answers";

// TEMPORARY self-test of automatic answers (removed after checking). Needs a secret token.
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const HASH = "ada5baae3923b3627a3ef5a8bc4391933a1e1008e39386452a9ca29273c11877";

export async function GET(req: Request) {
  const t = new URL(req.url).searchParams.get("t") ?? "";
  if (createHash("sha256").update(t).digest("hex") !== HASH) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!aiAnswersReady()) return NextResponse.json({ ready: false });
  try {
    const answers = await generateAnswers([{
      part: 1, title: "The tea gardens of Sylhet",
      paragraphs: [
        "Tea has been grown in the hills around Sreemangal since the 1850s. The first estates were planted by British companies, and today the district has more than ninety gardens.",
        "Most of the work is done by hand. Pickers take only the top two leaves and a bud, because these give the best flavour. A skilled picker can collect around twenty-five kilograms a day.",
        "Visitors often ask whether the tea is exported. Some of it is, but most is drunk within Bangladesh, where demand has grown quickly.",
      ],
      questions: [
        { number: 1, type: "tfng", prompt: "Tea was first grown near Sreemangal in the 1850s.", options: [], answer: "", group: "Questions 1-3: Write TRUE, FALSE or NOT GIVEN." },
        { number: 2, type: "tfng", prompt: "Machines now do most of the picking.", options: [], answer: "", group: "Questions 1-3: Write TRUE, FALSE or NOT GIVEN." },
        { number: 3, type: "tfng", prompt: "Sylhet tea is more expensive than Indian tea.", options: [], answer: "", group: "Questions 1-3: Write TRUE, FALSE or NOT GIVEN." },
        { number: 4, type: "sentence_completion", prompt: "Pickers take the top two leaves and a ______.", options: [], answer: "", group: "Question 4: Write ONE WORD ONLY from the passage." },
        { number: 5, type: "mcq_single", prompt: "Most of the tea is", options: [{ id: "A", label: "sent to Britain" }, { id: "B", label: "drunk in Bangladesh" }, { id: "C", label: "sold to tourists" }], answer: "", group: "Question 5: Choose the correct letter, A, B or C." },
      ],
    }]);
    return NextResponse.json({ ready: true, model: currentModel(), answers });
  } catch (e) {
    return NextResponse.json({ ready: true, model: currentModel(), error: e instanceof Error ? e.message : "failed" });
  }
}
