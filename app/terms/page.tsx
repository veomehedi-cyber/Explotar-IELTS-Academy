import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata = buildMetadata({
  title: "Terms & Conditions | Explotar IELTS Academy",
  description:
    "The terms that apply when you use the Explotar IELTS Academy website, free resources and courses, including enrolment, payments and acceptable use.",
  path: "/terms",
  keywords: ["Explotar IELTS Academy terms and conditions", "course terms", "website terms"],
});

// General template. Please have it reviewed, and add your real fee and refund policy, before relying on it.
const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    body: [
      `By using the ${site.name} website or joining one of our courses, you agree to these terms. If you do not agree, please do not use the website or services.`,
    ],
  },
  {
    id: "services",
    title: "Our services",
    body: [
      "We provide IELTS and related English-language preparation through online and offline courses, mock tests and free learning resources. Course content, schedules and instructors may change when necessary.",
    ],
  },
  {
    id: "enrolment",
    title: "Enrolment and fees",
    body: [
      "Enrolment is confirmed once you complete registration and pay the course fee communicated by our team. Fee, payment and refund details for each batch are shared at the time of enrolment. Please read them before paying.",
    ],
  },
  {
    id: "results",
    title: "No guarantee of results",
    body: [
      "Our teaching is designed to help you prepare, but your IELTS band score depends on many factors, including your effort, starting level and performance on the test day. We cannot guarantee a particular score.",
    ],
  },
  {
    id: "conduct",
    title: "Acceptable use",
    body: [
      "You agree to use our website and classes respectfully and lawfully. You must not misuse the website, attempt to disrupt it, or share paid course materials or class recordings with people who have not enrolled.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "The content on this website and in our courses, including text, practice materials, graphics and the Explotar name and logo, belongs to us or our licensors. Free resources are for your personal study and may not be republished or sold.",
    ],
  },
  {
    id: "third-party",
    title: "Third-party sites and the test provider",
    body: [
      "Our website may link to other sites, such as the official IELTS test providers. We do not control them and are not responsible for their content. We are an independent academy and are not affiliated with the British Council, IDP or Cambridge.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "To the extent permitted by law, we are not liable for indirect or consequential losses arising from your use of the website or services. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    id: "law",
    title: "Governing law",
    body: ["These terms are governed by the laws of Bangladesh."],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: ["We may update these terms from time to time. Continued use of the website or services after a change means you accept the updated terms."],
  },
  {
    id: "contact",
    title: "Contact us",
    body: [`Questions about these terms? Email ${site.email} or call ${site.phone}.`],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      crumb="Terms & conditions"
      title="Terms & Conditions"
      updated="30 November 2026"
      intro={`Please read these terms carefully. They explain the rules for using the ${site.name} website and joining our courses.`}
      sections={sections}
    />
  );
}
