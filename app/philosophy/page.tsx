import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { getPhilosophyPage } from "@/lib/content/site-content";

export const metadata = buildMetadata({
  title: "Our Teaching Philosophy | Explotar IELTS Academy",
  description:
    "How we teach IELTS at Explotar IELTS Academy: diagnose first, practise with purpose, get honest feedback and test under real exam conditions.",
  path: "/philosophy",
  keywords: ["IELTS teaching method", "IELTS preparation approach", "Explotar philosophy"],
});

export const revalidate = 300;

export default async function PhilosophyPage() {
  const page = await getPhilosophyPage();
  return (
    <>
      <PageHero
        crumb="Philosophy"
        eyebrow="Our philosophy"
        title={page.heroTitle}
        description={page.heroText}
      />

      <section className="container-page py-10 sm:py-16">
        <SectionHeading eyebrow="Principles" title={page.principlesTitle} />
        <div className="grid gap-5 md:grid-cols-2">
          {page.principles.map((p, i) => (
            <article key={i} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="font-bangla text-4xl font-bold text-rose-500">{String(i + 1).padStart(2, "0")}</span>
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
            <h2 className="mt-2 font-bangla text-3xl font-bold sm:text-4xl">{page.cycleTitle}</h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {page.cycle.map(({ title, text }, i) => (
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
          {page.quote}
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
