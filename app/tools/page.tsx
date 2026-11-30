import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { tools } from "@/data/tools";
import { PageHero } from "@/components/page-hero";
import { CtaBanner } from "@/components/cta-banner";

export const metadata = buildMetadata({
  title: "Free IELTS Tools & Calculators | Explotar IELTS Academy",
  description:
    "Free online IELTS tools: calculate your band score, practise typing speed, learn vocabulary with Bangla meanings and find the right course with a free assessment.",
  path: "/tools",
  keywords: ["IELTS tools", "IELTS band score calculator", "IELTS typing practice", "IELTS vocabulary flashcards"],
});

export default function ToolsPage() {
  return (
    <>
      <PageHero
        crumb="Tools"
        eyebrow="Free tools"
        title="Practical tools for your IELTS preparation"
        description="Everything runs in your browser. No sign-up needed and nothing you enter is sent anywhere."
      />
      <section className="container-page py-14">
        <ul className="grid gap-6 sm:grid-cols-2">
          {tools.map(({ href, title, description, tag, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-rose-50 p-3.5 text-primary">
                    <Icon size={26} />
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{tag}</span>
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900 group-hover:text-primary">{title}</h2>
                <p className="mt-2 flex-1 leading-7 text-slate-600">{description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  Open tool <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBanner />
    </>
  );
}
