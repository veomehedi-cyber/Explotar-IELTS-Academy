import { buildMetadata } from "@/lib/seo";
import { getStories } from "@/lib/content/success-stories";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";
import { SuccessGrid } from "@/components/success/success-grid";
import { SectionHeading } from "@/components/page-hero";
import { VideoCard } from "@/components/testimonials/video-card";
import { ReviewShots } from "@/components/testimonials/review-shots";
import { getTestimonials } from "@/lib/content/testimonials";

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
  const [stories, testimonials] = await Promise.all([getStories(), getTestimonials()]);
  const videos = testimonials.filter((t) => t.kind === "video");
  const shots = testimonials.filter((t) => t.kind === "image");
  return (
    <>
      <PageHero
        crumb="Success stories"
        eyebrow="Student results"
        title="Real goals. Real band scores."
        description="Filter by band score and click any card to view it larger. Use the arrow keys to move between results."
      />
      <section className="container-page py-10 sm:py-14">
        {stories.length > 0 ? (
          <SuccessGrid stories={stories} />
        ) : (
          <p className="rounded-2xl border border-dashed p-10 text-center text-slate-500">
            Student results will be published here soon.
          </p>
        )}
      </section>
      {videos.length > 0 && (
        <section id="reviews" className="scroll-mt-24 bg-slate-50 py-12 sm:py-16">
          <div className="container-page">
            <SectionHeading eyebrow="Video reviews" title="শিক্ষার্থীদের মুখেই শুনুন" description="Tap a video to play it. Videos load only when you press play." />
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {videos.map((t) => (
                <li key={t.id}><VideoCard t={t} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {shots.length > 0 && (
        <section id={videos.length ? undefined : "reviews"} className="container-page scroll-mt-24 py-12 sm:py-16">
          <SectionHeading eyebrow="What students say" title="Reviews & more results" description="Messages and posts from our students. Tap any card to see it full size." />
          <ReviewShots items={shots} />
        </section>
      )}
      <CtaBanner title="Be our next success story" text="Join a batch and start working towards your target band score." />
    </>
  );
}
