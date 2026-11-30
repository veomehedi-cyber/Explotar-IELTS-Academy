import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { PageHero, SectionHeading } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { TypingTest } from "@/components/tools/typing-test";

export const metadata = buildMetadata({
  title: "Typing Practice Test (WPM & Accuracy) | Explotar IELTS Academy",
  description:
    "Free timed typing test with live WPM, accuracy and error highlighting. Build typing speed and accuracy for the computer-delivered IELTS Writing test.",
  path: "/tools/typing-practice",
  keywords: ["typing practice", "typing test WPM", "IELTS computer-delivered typing", "typing accuracy test"],
});

const tips = [
  ["Look at the text, not the keys", "Keep your eyes on the passage and let your fingers find the keys."],
  ["Accuracy first, speed second", "Every mistake costs time to fix. Slow down until errors become rare."],
  ["Practise in short, regular sessions", "Ten focused minutes a day beat one long session each week."],
  ["Use the same layout as the exam", "Practise on a standard keyboard so the layout feels familiar on test day."],
];

export default function TypingPracticePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Typing Practice Test",
          url: `${site.url}/tools/typing-practice`,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
      <PageHero
        crumb="Typing practice"
        eyebrow="Free tool"
        title="Typing practice test"
        description="Type the passage as quickly and accurately as you can. Your WPM and accuracy update live, and mistakes are highlighted."
      />
      <section className="container-page max-w-4xl py-14">
        <TypingTest />
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Why it matters" title="Typing and the computer-delivered test" />
            <p className="leading-8 text-slate-600">
              If you take IELTS on a computer, you type your Writing answers. Typing steadily and accurately leaves more of
              your time for planning and checking your essay. The passages here use IELTS-style topics so you also get
              familiar with the vocabulary.
            </p>
            <p className="mt-4 leading-8 text-slate-600">
              <strong>How scores are calculated:</strong> Net WPM counts only correctly typed characters (every 5
              characters is one word). Gross WPM counts everything you typed. Accuracy is the share of typed characters
              that match the passage.
            </p>
          </div>
          <ul className="space-y-4">
            {tips.map(([title, text]) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
