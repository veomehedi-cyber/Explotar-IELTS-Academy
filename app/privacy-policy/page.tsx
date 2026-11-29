import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata = buildMetadata({
  title: "Privacy Policy | Explotar IELTS Academy",
  description:
    "How Explotar IELTS Academy collects, uses and protects your personal information when you use our website, contact us or enrol in a course.",
  path: "/privacy-policy",
  keywords: ["Explotar IELTS Academy privacy policy", "data protection"],
});

// General template. Please have it reviewed to match your real data practices before relying on it.
const sections: LegalSection[] = [
  {
    id: "information",
    title: "Information we collect",
    body: [
      "We collect the information you choose to give us, such as your name, phone number, email address, the course you are interested in and the message you write when you contact us or apply for admission.",
      "Like most websites, our hosting and analytics tools may automatically record technical data such as your browser type, device and the pages you visit.",
    ],
  },
  {
    id: "use",
    title: "How we use your information",
    body: [
      "We use your information to reply to your enquiries, help you choose and join a course, share class and batch updates, and improve our website and teaching materials.",
      "We do not sell your personal information.",
    ],
  },
  {
    id: "whatsapp",
    title: "Contact through WhatsApp and email",
    body: [
      "Our contact form prepares a message that you send through WhatsApp. Messages sent this way are handled by WhatsApp under its own terms and privacy policy. If you email us, your message is handled by your email provider and ours.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing your information",
    body: [
      "We share information only with service providers that help us run the website and our services (for example, hosting), and where required by law. These providers may only use your information to provide their services to us.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    body: [
      "Our website may use cookies or similar technologies to keep the site working and to understand how it is used. You can control cookies through your browser settings.",
    ],
  },
  {
    id: "retention",
    title: "Retention and security",
    body: [
      "We keep your information only as long as needed for the purposes described above. We take reasonable steps to protect it, but no online service can guarantee complete security.",
    ],
  },
  {
    id: "rights",
    title: "Your choices",
    body: [
      "You can ask us to access, correct or delete the personal information we hold about you, or ask us to stop contacting you, by using the details below.",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: [
      "If you are under 18, please use our services with the involvement of a parent or guardian.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: ["We may update this policy from time to time. The “last updated” date at the top shows when it last changed."],
  },
  {
    id: "contact",
    title: "Contact us",
    body: [`Questions about this policy? Email ${site.email} or call ${site.phone}. ${site.name}, ${site.address}.`],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      crumb="Privacy policy"
      title="Privacy Policy"
      updated="30 November 2026"
      intro={`This policy explains how ${site.name} handles your personal information when you use our website and services.`}
      sections={sections}
    />
  );
}
