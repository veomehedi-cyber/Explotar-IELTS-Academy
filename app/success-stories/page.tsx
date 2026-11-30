import { buildMetadata } from "@/lib/seo";
import { getStories } from "@/lib/content/success-stories";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { SuccessGrid } from "@/components/success/success-grid";

// Rebuilt in the background at most every 5 minutes (ISR).
export const revalidate = 300;

export const metadata = buildMetadata({
  title: "IELTS Success Stories & Band Scores | Explotar IELTS Academy",
  description:
    "Browse IELTS results from Explotar IELTS Academy learners. Filter by band score and open any result to view it in full.",
  path: "/success-stories",
  keywords: ["IELTS success stories", "IELTS band 8 Bangladesh", "IELTS results", "student results"],
});

export default async function SuccessStoriesPage() {
  const stories = await getStories();
  return (
    <>
      <PageHero
        crumb="Success stories"
        eyebrow="Student results"
        title="Real goals. Real band scores."
        description="Filter by band score and click any card to view it larger. Use the arrow keys to move between results."
      />
      <section className="container-page py-14">
        {stories.length > 0 ? (
          <SuccessGrid stories={stories} />
        ) : (
          <p className="rounded-2xl border border-dashed p-10 text-center text-slate-500">
            Student results will be published here soon.
          </p>
        )}
      </section>
      <CtaBanner title="Be our next success story" text="Join a batch and start working towards your target band score." />
    </>
  );
}
