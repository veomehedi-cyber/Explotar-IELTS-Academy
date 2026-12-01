import HomeSections from "@/components/home";
import { getHomeBatches, getOfflineCourses } from "@/lib/content/courses";
import { getFeaturedStories, getReviews } from "@/lib/content/success-stories";
import { getTestimonials } from "@/lib/content/testimonials";

// Static page, rebuilt in the background at most every 5 minutes (ISR).
export const revalidate = 300;

export default async function Home() {
  const [stories, offlineCourses, reviews, videos, batches] = await Promise.all([
    getFeaturedStories(3),
    getOfflineCourses(),
    getReviews(12),
    getTestimonials({ featuredOnly: true, kind: "video" }),
    getHomeBatches(3),
  ]);
  return (
    <HomeSections stories={stories} offlineCourses={offlineCourses} reviews={reviews.items} rating={reviews.average} videos={videos} batches={batches} />
  );
}
