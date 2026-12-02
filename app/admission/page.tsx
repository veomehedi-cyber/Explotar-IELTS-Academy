import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Laptop, MessageCircle, Phone, School, ShieldCheck, Upload, Wallet } from "lucide-react";
import { Countdown } from "@/components/admission/countdown";
import { getAdmissionCourses, getAdmissionSettings, longDate, PAYMENT_METHODS, taka, usableMethods, type AdmissionCourse } from "@/lib/content/admission";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 120;
export const metadata: Metadata = buildMetadata({
  title: "IELTS Admission Online (bKash, Nagad, Rocket)",
  description: "Apply online for IELTS and Spoken English courses at Explotar IELTS Academy. Choose your course and batch, pay with bKash, Nagad or Rocket, and get confirmation within 24 hours.",
  path: "/admission",
  keywords: ["IELTS admission", "IELTS course admission Sreemangal", "online IELTS admission bKash"],
});

const STEPS = [
  { Icon: CheckCircle2, title: "তথ্য দিন", text: "নাম, ফোন ও ইমেইল" },
  { Icon: School, title: "কোর্স বাছুন", text: "কোর্স ও ব্যাচ সিলেক্ট করুন" },
  { Icon: Wallet, title: "পেমেন্ট করুন", text: "বিকাশ, নগদ বা রকেটে" },
  { Icon: Upload, title: "প্রমাণ দিন", text: "Transaction ID ও স্ক্রিনশট" },
];

function CourseCard({ c }: { c: AdmissionCourse }) {
  const online = c.mode === "online";
  const next = c.batches[0];
  const meta = [c.duration, c.classCount].filter(Boolean).join(" · ");
  return (
    <li className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
      <div className="flex items-start justify-between gap-3 p-5 pb-0 sm:p-6 sm:pb-0">
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${online ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-primary"}`}>
          {online ? <><Laptop size={12} className="mr-1 inline" aria-hidden />Online</> : <><School size={12} className="mr-1 inline" aria-hidden />Classroom</>}
        </span>
        {next && <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">ভর্তি চলছে</span>}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-bangla text-xl font-bold leading-snug text-slate-950">{c.title}</h3>
        {meta && <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><Clock size={14} aria-hidden /> {meta}</p>}
        {c.highlights.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {c.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden /> <span className="line-clamp-2">{h}</span></li>
            ))}
          </ul>
        )}
        {next && (
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <CalendarDays size={15} className="text-primary" aria-hidden />
            <b>পরের ব্যাচ:</b> {longDate(next.startsOn)}
            {next.deadline && <span className="text-slate-500">· ভর্তির শেষ দিন {longDate(next.deadline)}</span>}
          </p>
        )}
        <div aria-hidden className="min-h-5 flex-1" />
        <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">কোর্স ফি</p>
            <p className="text-2xl font-extrabold text-slate-950">{taka(c.fee)}</p>
            {c.payNow != null && c.fee != null && c.payNow < c.fee && <p className="text-xs text-slate-500">ভর্তির সময় {taka(c.payNow)}</p>}
          </div>
          <div className="flex flex-col items-end gap-1">
            <Link href={`/admission/apply?course=${c.id}`} className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-primary px-5 font-bold text-white hover:bg-rose-700">
              ভর্তি হন <ArrowRight size={16} aria-hidden />
            </Link>
            <Link href={c.href} className="text-xs font-semibold text-slate-500 hover:text-primary">কোর্সের বিস্তারিত</Link>
          </div>
        </div>
      </div>
    </li>
  );
}

export default async function AdmissionPage() {
  const [courses, settings] = await Promise.all([getAdmissionCourses(), getAdmissionSettings()]);
  const deadlines = courses.flatMap((c) => c.batches.map((b) => b.deadline ?? b.startsOn)).filter((d): d is string => !!d).sort();
  const soonest = deadlines[0];
  const methods = usableMethods(settings);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-rose-50 via-white to-white">
        <div aria-hidden className="hero-grid absolute inset-0 -z-10 opacity-60" />
        <div className="container-page py-12 text-center sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-sm font-semibold text-rose-800 shadow-sm">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" /><span className="relative h-2 w-2 rounded-full bg-primary" /></span>
            {settings.open ? "অনলাইন ভর্তি চলছে" : "ভর্তি সাময়িক বন্ধ"}
          </p>
          <h1 lang="bn" className="mx-auto mt-5 max-w-3xl font-bangla text-4xl font-bold leading-tight text-slate-950 [text-wrap:balance] sm:text-5xl">
            ঘরে বসেই ভর্তি হন, <span className="text-primary">আজই প্রস্তুতি শুরু করুন</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            কোর্স বাছুন, বিকাশ/নগদ/রকেটে পেমেন্ট করুন, আর ২৪ ঘণ্টার মধ্যে আপনার সিট কনফার্ম করে দেব।
          </p>
          {settings.open && soonest && (
            <div className="mt-8"><Countdown date={soonest} label="পরের ব্যাচের ভর্তির শেষ সময় বাকি" /></div>
          )}
          <ol className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map(({ Icon, title, text }, i) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-left shadow-sm">
                <span className="flex items-center gap-2 text-xs font-bold text-primary"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">{i + 1}</span> <Icon size={14} aria-hidden /></span>
                <p className="mt-2 font-bangla font-bold text-slate-900">{title}</p>
                <p className="font-bangla text-xs text-slate-500">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page pb-14">
        {!settings.open ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center">
            <p className="font-bangla text-lg text-amber-900">{settings.closedMessage}</p>
            <a href={`https://wa.me/${site.whatsapp}`} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"><MessageCircle size={18} aria-hidden /> WhatsApp</a>
          </div>
        ) : courses.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-slate-600">এই মুহূর্তে কোনো কোর্সে ভর্তি চলছে না। শীঘ্রই নতুন ব্যাচ আসছে।</p>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-bangla text-2xl font-bold text-slate-950 sm:text-3xl">কোর্স বেছে নিন</h2>
                <p className="text-sm text-slate-600">যে কোর্সে ভর্তি হতে চান, তার &ldquo;ভর্তি হন&rdquo; বাটনে চাপুন।</p>
              </div>
              {methods.length > 0 && (
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5">
                  <span className="text-xs font-semibold text-slate-500">পেমেন্ট:</span>
                  {methods.map((m) => <Image key={m.id} src={m.logo} alt={m.name} width={60} height={28} className="h-6 w-auto" />)}
                </div>
              )}
            </div>
            <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{courses.map((c) => <CourseCard key={c.id} c={c} />)}</ul>
          </>
        )}

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-950 p-6 text-white md:col-span-2">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-300"><ShieldCheck size={18} aria-hidden /> নিরাপদ ভর্তি</p>
            <p className="mt-3 font-bangla text-lg leading-8 text-slate-200">
              আপনার পেমেন্টের তথ্য শুধু আমাদের অ্যাডমিন টিম দেখতে পায়। পেমেন্ট যাচাই হলে আপনাকে ফোন/WhatsApp-এ জানানো হবে, আর ক্লাসের সব তথ্য পাঠিয়ে দেওয়া হবে।
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <p className="font-bangla text-lg font-bold text-slate-950">ভর্তির আগে প্রশ্ন আছে?</p>
            <p className="mt-1 text-sm text-slate-600">ফ্রি কাউন্সেলিং নিন, তারপর সিদ্ধান্ত নিন।</p>
            <div className="mt-4 grid gap-2">
              <a href={`tel:${site.phoneIntl}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-300 font-semibold hover:border-primary"><Phone size={16} aria-hidden /> {site.phone}</a>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 font-semibold text-white"><MessageCircle size={16} aria-hidden /> WhatsApp</a>
              <Link href="/#free-counseling" className="text-center text-sm font-semibold text-primary">ফ্রি কাউন্সেলিং ফর্ম →</Link>
            </div>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">{PAYMENT_METHODS.map((m) => m.name).join(", ")} are trademarks of their respective owners.</p>
      </section>
    </>
  );
}
