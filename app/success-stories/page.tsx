import { buildMetadata } from "@/lib/seo";
import { stories } from "@/data/success-stories";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { SuccessGrid } from "@/components/success/success-grid";

export const metadata = buildMetadata({
  title: "IELTS Success Stories & Band Scores | Explotar IELTS Academy",
  description:
    "Browse IELTS results from Explotar IELTS Academy learners. Filter by band score and open any result to view it in full.",
  path: "/success-stories",
  keywords: ["IELTS success stories", "IELTS band 8 Bangladesh", "IELTS results", "student results"],
});

export default function SuccessStoriesPage() {
  return (
    <>
      <PageHero
        crumb="Success stories"
        eyebrow="Student results"
        title="Real goals. Real band scores."
        description="Filter by band score and click any card to view it larger. Use the arrow keys to move between results."
      />
      <section className="container-page py-14">
        <SuccessGrid stories={stories} />
      </section>
      <CtaBanner title="Be our next success story" text="Join a batch and start working towards your target band score." />
    </>
  );
}
