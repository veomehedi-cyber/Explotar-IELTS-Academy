import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { BandCalculator } from "@/components/tools/band-calculator";

export const metadata = buildMetadata({
  title: "IELTS Band Score Calculator | Explotar IELTS Academy",
  description:
    "Free IELTS band score calculator. Enter your Listening and Reading raw scores (out of 40) and your Writing and Speaking bands to get all four bands and your overall band.",
  path: "/tools/band-score-calculator",
  keywords: [
    "IELTS band score calculator",
    "IELTS overall band calculator",
    "IELTS raw score to band",
    "IELTS listening score calculator",
    "IELTS reading score calculator",
  ],
});

const examples: [string, string, string][] = [
  ["6.125", "6.0", "rounds down to the whole band"],
  ["6.25", "6.5", "rounds up to the half band"],
  ["6.625", "6.5", "rounds down to the half band"],
  ["6.75", "7.0", "rounds up to the next whole band"],
];

export default function BandCalculatorPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "IELTS Band Score Calculator",
          url: `${site.url}/tools/band-score-calculator`,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
      <PageHero
        crumb="Band score calculator"
        eyebrow="Free tool"
        title="IELTS band score calculator"
        description="Turn your raw Listening and Reading scores into bands, add your Writing and Speaking bands, and see your overall score."
      />
      <section className="container-page py-14">
        <BandCalculator />
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="How it works" title="How the overall band is rounded" />
            <p className="leading-8 text-slate-600">
              Your overall band is the average of the four module bands, rounded to the nearest half band. An average that
              ends in .25 rounds up to the next half band, and one that ends in .75 rounds up to the next whole band.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Examples of overall band rounding</caption>
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Average</th>
                    <th className="px-4 py-3 font-semibold">Overall</th>
                    <th className="px-4 py-3 font-semibold">Rule</th>
                  </tr>
                </thead>
                <tbody>
                  {examples.map(([avg, overall, rule]) => (
                    <tr key={avg} className="border-t border-slate-100">
                      <td className="px-4 py-3">{avg}</td>
                      <td className="px-4 py-3 font-bold text-primary">{overall}</td>
                      <td className="px-4 py-3 text-slate-600">{rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Please note" title="This is an estimate" />
            <ul className="space-y-3 leading-7 text-slate-600">
              <li>
                Raw-score conversion tables are published as a guide. The exact conversion can vary slightly between
                test versions, so your official result may differ by a small amount.
              </li>
              <li>
                Writing and Speaking are marked by trained examiners using band descriptors, not by a raw score. Use your
                teacher’s feedback or a mock-test result for those two bands.
              </li>
              <li>Only your official IELTS Test Report Form is a valid result.</li>
              <li>Nothing you enter here leaves your browser.</li>
            </ul>
          </div>
        </div>
      </section>
      <CtaBanner title="Want to raise your band score?" text="Talk to our team about the right batch for your target score." />
    </>
  );
}
