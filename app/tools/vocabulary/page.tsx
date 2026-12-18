import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getVocabulary } from "@/lib/content/tools";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { Flashcards } from "@/components/tools/flashcards";

export const metadata = buildMetadata({
  title: "IELTS Vocabulary Flashcards | Explotar IELTS Academy",
  description:
    "Learn IELTS academic vocabulary with flashcards: English word, Bangla meaning, example sentence and pronunciation audio. Mark words you know and review the rest.",
  path: "/tools/vocabulary",
  keywords: ["IELTS vocabulary", "IELTS vocabulary Bangla meaning", "English flashcards Bangla", "academic word list"],
});

export const revalidate = 300;

export default async function VocabularyPage() {
  const vocabulary = await getVocabulary();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "IELTS Vocabulary Flashcards",
          url: `${site.url}/tools/vocabulary`,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
      <PageHero
        crumb="Vocabulary"
        eyebrow="Free tool"
        title="IELTS vocabulary flashcards"
        description={`${vocabulary.length} useful academic words with Bangla meanings, example sentences and audio. Flip the card, listen, then tell us whether you know it.`}
      />
      <section className="container-page py-14">
        <Flashcards words={vocabulary} />
      </section>
      <section className="container-page max-w-3xl pb-6 text-center">
        <p className="leading-8 text-slate-600">
          Words you mark “I know it” are remembered on this device. Words marked “Review again” come back later in the
          deck until you know them. Pronunciation uses your browser’s built-in text-to-speech.
        </p>
      </section>
      <CtaBanner title="Build your vocabulary in class" text="Our courses teach vocabulary in context, with speaking and writing practice." />
    </>
  );
}
