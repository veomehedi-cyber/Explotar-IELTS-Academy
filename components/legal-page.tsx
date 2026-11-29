import { PageHero } from "@/components/page-hero";

export type LegalSection = { id: string; title: string; body: string[] };

export function LegalPage({
  crumb,
  title,
  updated,
  intro,
  sections,
}: {
  crumb: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero crumb={crumb} eyebrow="Legal" title={title} description={`Last updated: ${updated}`} />
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[260px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">On this page</p>
            <ul className="space-y-2 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-slate-600 hover:text-primary">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <article className="max-w-3xl">
          <p className="text-lg leading-8 text-slate-700">{intro}</p>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28 pt-10">
              <h2 className="text-2xl font-bold text-slate-950">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-4 leading-8 text-slate-600">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
