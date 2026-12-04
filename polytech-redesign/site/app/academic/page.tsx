import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import AcademicExplorer from "@/components/AcademicExplorer";
import { TECHNOLOGIES } from "@/lib/data/technologies";

export const metadata: Metadata = { title: "একাডেমিক তথ্য" };

export default function AcademicPage({ searchParams }: { searchParams: { tech?: string; semester?: string } }) {
  const tech = TECHNOLOGIES.some((t) => t.slug === searchParams.tech) ? searchParams.tech! : "computer";
  const sem = Math.min(8, Math.max(1, Number(searchParams.semester) || 4));
  return (
    <>
      <PageHero crumb="ACADEMIC" title="একাডেমিক তথ্য" text="চার বছর মেয়াদি ডিপ্লোমা কোর্সে মোট ৮টি পর্ব। টেকনোলজি ও পর্ব বেছে নিয়ে সেই পর্বের বিষয়গুলো দেখুন।" />
      <section><div className="wrap"><AcademicExplorer tech={tech} semester={sem} /></div></section>
    </>
  );
}
