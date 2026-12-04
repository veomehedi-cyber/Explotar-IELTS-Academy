import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ResultLookup from "@/components/ResultLookup";
import { toAsciiDigits } from "@/lib/bn";

export const metadata: Metadata = { title: "মিডটার্ম রেজাল্ট" };

export default function ResultsPage({ searchParams }: { searchParams: { roll?: string; semester?: string } }) {
  const roll = toAsciiDigits(searchParams.roll ?? "").trim();
  const semester = Number(toAsciiDigits(searchParams.semester ?? "")) || 4;
  return (
    <>
      <PageHero crumb="RESULT / MIDTERM" title="মিডটার্ম পরীক্ষার ফলাফল" text="বোর্ড রোল নম্বর ও পর্ব দিয়ে প্রতিটি বিষয়ের মিডটার্ম নম্বর দেখুন এবং প্রয়োজনে প্রিন্ট করুন।" />
      <section><div className="wrap"><ResultLookup initialRoll={roll} initialSemester={semester} /></div></section>
    </>
  );
}
