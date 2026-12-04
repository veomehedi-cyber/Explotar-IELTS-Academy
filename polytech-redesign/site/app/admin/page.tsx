import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import AdminPanel from "@/components/AdminPanel";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "অ্যাডমিন", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <>
      <PageHero crumb="ADMIN / RESULTS" title="অ্যাডমিন প্যানেল" text="শিক্ষকরা এখান থেকে মিডটার্ম পরীক্ষার নম্বর আপলোড ও প্রকাশ করবেন।" />
      <section><div className="wrap"><AdminPanel loggedIn={isAdmin()} /></div></section>
    </>
  );
}
