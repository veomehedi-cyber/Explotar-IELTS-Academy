import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import NoticeBoard from "@/components/NoticeBoard";

export const metadata: Metadata = { title: "নোটিশ বোর্ড" };

export default function NoticesPage() {
  return (
    <>
      <PageHero crumb="NOTICE BOARD" title="নোটিশ বোর্ড" text="পরীক্ষা, ভর্তি, ফলাফল, বৃত্তি ও হোস্টেল সংক্রান্ত সব বিজ্ঞপ্তি এক জায়গায়। নতুন নোটিশ সবার উপরে থাকে।" />
      <section><div className="wrap"><NoticeBoard /></div></section>
    </>
  );
}
