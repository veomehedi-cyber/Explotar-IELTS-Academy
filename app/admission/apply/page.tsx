import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionWizard } from "@/components/admission/admission-wizard";
import { getAdmissionCourses, getAdmissionSettings, usableMethods } from "@/lib/content/admission";
import { getSessionUser } from "@/lib/auth/session";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admission form | Explotar IELTS Academy", robots: { index: false, follow: true } };

export default async function ApplyPage(props: { searchParams: Promise<{ course?: string }> }) {
  const searchParams = await props.searchParams;
  const [courses, settings, session] = await Promise.all([getAdmissionCourses(), getAdmissionSettings(), getSessionUser()]);
  const methods = usableMethods(settings);

  if (!settings.open || courses.length === 0 || methods.length === 0) {
    return (
      <section className="container-page max-w-xl py-16 text-center">
        <h1 className="font-bangla text-2xl font-bold">অনলাইন ভর্তি এই মুহূর্তে চালু নেই</h1>
        <p className="mt-3 text-slate-600">{settings.open ? "পেমেন্ট নাম্বার শীঘ্রই যোগ করা হবে।" : settings.closedMessage}</p>
        <div className="mt-6 flex justify-center gap-3">
          <a href={`https://wa.me/${site.whatsapp}`} className="inline-flex min-h-12 items-center rounded-full bg-emerald-600 px-6 font-bold text-white">WhatsApp করুন</a>
          <Link href="/admission" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 px-6 font-semibold">ফিরে যান</Link>
        </div>
      </section>
    );
  }

  const p = session?.profile;
  return (
    <AdmissionWizard
      courses={courses}
      settings={settings}
      methods={methods.map((m) => m.id)}
      initialCourseId={courses.some((c) => c.id === searchParams.course) ? searchParams.course! : courses[0].id}
      prefill={{
        full_name: p?.full_name ?? "",
        email: session?.user.email ?? "",
        phone: p?.phone ?? "",
        district: p?.district ?? "",
      }}
      signedIn={Boolean(session)}
    />
  );
}
