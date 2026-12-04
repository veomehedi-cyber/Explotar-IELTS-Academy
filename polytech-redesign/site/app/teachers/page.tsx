import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import TeacherDirectory from "@/components/TeacherDirectory";
import { TECHNOLOGIES } from "@/lib/data/technologies";

export const metadata: Metadata = { title: "শিক্ষকমণ্ডলী" };

export default function TeachersPage({ searchParams }: { searchParams: { tech?: string } }) {
  const tech = TECHNOLOGIES.some((t) => t.slug === searchParams.tech) ? searchParams.tech! : "all";
  return (
    <>
      <PageHero crumb="FACULTY DIRECTORY" title="শিক্ষকমণ্ডলী" text="টেকনোলজি অনুযায়ী শিক্ষকদের তালিকা, পদবি ও যোগাযোগের তথ্য।" />
      <section><div className="wrap"><TeacherDirectory tech={tech} /></div></section>
    </>
  );
}
