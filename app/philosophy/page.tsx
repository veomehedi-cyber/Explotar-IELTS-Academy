import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";

export const metadata = buildMetadata({
  title: "Our Teaching Philosophy | Explotar IELTS Academy",
  description:
    "How we teach IELTS at Explotar IELTS Academy: diagnose first, practise with purpose, get honest feedback and test under real exam conditions.",
  path: "/philosophy",
  keywords: ["IELTS teaching method", "IELTS preparation approach", "Explotar philosophy"],
});

const principles = [
  {
    n: "01",
    title: "Start with where you are",
    text: "Every learner begins with a diagnostic so we know your current level in each module. A good plan starts from an honest baseline, not a one-size-fits-all syllabus.",
  },
  {
    n: "02",
    title: "Understand the test, then master it",
    text: "We teach the format, the question types and the band descriptors first. When you know exactly what examiners look for, your practice becomes targeted.",
  },
  {
    n: "03",
    title: "Practise with purpose",
    text: "Practice is most useful when it is focused. Each task has a goal, such as timing, vocabulary range, coherence or accuracy, so effort turns into improvement.",
  },
  {
    n: "04",
    title: "Feedback that you can act on",
    text: "Marks alone do not help. We explain why an answer worked or did not, and give a specific next step you can apply in your following attempt.",
  },
  {
    n: "05",
    title: "Test under real conditions",
    text: "Regular timed mock tests build stamina and calm. By exam day, the format and the clock should feel familiar.",
  },
];

const flow = [
  ["Assess", "Diagnostic test and goal setting"],
  ["Learn", "Strategy and skill lessons per module"],
  ["Practise", "Guided tasks and homework"],
  ["Review", "Feedback and error analysis"],
  ["Test", "Full mock test and band estimate"],
];

export default function PhilosophyPage() {
  return (
    <>
      <PageHero
        crumb="Philosophy"
        eyebrow="Our philosophy"
        title="Learning IELTS should feel clear, structured and achievable"
        description="Our approach is simple: understand the test, practise the right skills, learn from feedback and repeat until you are ready."
      />

      <section className="container-page py-10 sm:py-16">
        <SectionHeading eyebrow="Principles" title="Five ideas behind every class" />
        <div className="grid gap-5 md:grid-cols-2">
          {principles.map((p) => (
            <article key={p.n} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="font-bangla text-4xl font-bold text-rose-500">{p.n}</span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
                <p className="mt-2 leading-7 text-slate-600">{p.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-950 py-10 sm:py-16 text-white">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-rose-300">How it works</p>
            <h2 className="mt-2 font-bangla text-3xl font-bold sm:text-4xl">The learning cycle</h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {flow.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="text-sm font-semibold text-rose-300">Step {i + 1}</span>
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-10 sm:py-16 text-center">
        <p className="mx-auto max-w-3xl font-bangla text-2xl font-semibold leading-relaxed text-slate-900 sm:text-3xl">
          “Progress comes from clear goals, consistent practice and feedback you can use.”
        </p>
        <p className="mt-4 text-slate-500">The idea that guides how we teach</p>
        <Link href="/courses" className="mt-8 inline-flex rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700">
          Explore our courses
        </Link>
      </section>

      <CtaBanner />
    </>
  );
}
