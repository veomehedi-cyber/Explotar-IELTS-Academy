import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SyllabusPicker from "@/components/SyllabusPicker";
import { TECHNOLOGIES } from "@/lib/data/technologies";

export const metadata: Metadata = { title: "মিডটার্ম সিলেবাস" };

export default function SyllabusPage({ searchParams }: { searchParams: { tech?: string } }) {
  const tech = TECHNOLOGIES.some((t) => t.slug === searchParams.tech) ? searchParams.tech! : "computer";
  return (
    <>
      <PageHero crumb="SYLLABUS & RESOURCES" title="সিলেবাস ও রিসোর্স" text="প্রতি পর্বের মিডটার্ম পরীক্ষার সিলেবাস টেকনোলজি ও পর্ব অনুযায়ী এখান থেকে ডাউনলোড করুন।" />
      <section><div className="wrap"><SyllabusPicker tech={tech} /></div></section>
    </>
  );
}
