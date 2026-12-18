import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { AssessmentQuiz } from "@/components/tools/assessment-quiz";
import { getAssessment } from "@/lib/content/tools";

export const metadata = buildMetadata({
  title: "Free IELTS Course Assessment | Explotar IELTS Academy",
  description:
    "Answer 10 quick questions about your goals, level and learning style, and get a personalised course recommendation from Explotar IELTS Academy.",
  path: "/free-assessment",
  keywords: ["free IELTS assessment", "which IELTS course", "IELTS course recommendation", "IELTS level test"],
});

export const revalidate = 300;

export default async function FreeAssessmentPage() {
  const { courses, questions } = await getAssessment();
  return (
    <>
      <PageHero
        crumb="Free assessment"
        eyebrow={`2 minutes · ${questions.length} questions`}
        title="Find the right course for you"
        description="Tell us about your goal, level and how you like to learn. We will recommend the Explotar course that fits best."
      />
      <section className="container-page py-14">
        <AssessmentQuiz courses={courses} questions={questions} />
      </section>
    </>
  );
}
