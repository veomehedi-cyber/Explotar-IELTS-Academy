import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock, Laptop, MessageCircle, Phone, School } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CounselingForm } from "@/components/forms/counseling-form";
import { courseHref, getCourses, getHomeBatches, type CourseSummary } from "@/lib/content/courses";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;
export const metadata: Metadata = buildMetadata({
  title: "IELTS Admission",
  description: "Apply for an IELTS course at Explotar IELTS Academy. Choose a batch and talk to our counselors.",
  path: "/admission",
});

const STEPS = [
  { title: "Choose a course", text: "Online or classroom, pick what fits you." },
  { title: "Send the form", text: "Takes one minute, no payment needed." },
  { title: "We confirm your batch", text: "Our counselor calls you within a day." },
];

function CourseCard({ c }: { c: CourseSummary }) {
  const online = c.category === "online";
  const meta = [c.duration, c.classCount].filter(Boolean).join(" · ");
  return (
    <li className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <span className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex ${online ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-primary"}`}>
          {online ? <Laptop size={20} aria-hidden /> : <School size={20} aria-hidden />}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${online ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-primary"}`}>
          {online ? "Online" : "Classroom"}
        </span>
      </div>
      <h3 className="mt-3 font-bangla sm:mt-4 text-lg font-bold leading-snug text-slate-950">{c.title}</h3>
      {meta && (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <Clock size={14} aria-hidden /> {meta}
        </p>
      )}
      {c.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{c.description}</p>}
      <div aria-hidden className="min-h-4 flex-1" />
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-sm font-semibold text-slate-800">{c.price}</span>
        <div className="flex items-center gap-2">
          <Link href={courseHref(c)} className="inline-flex min-h-tap items-center px-1 text-sm font-semibold text-slate-600 hover:text-primary">
            Details
          </Link>
          <a href="#apply" className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-white hover:bg-rose-700">
            Apply <ArrowRight size={15} aria-hidden />
          </a>
        </div>
      </div>
    </li>
  );
}

export default async function AdmissionPage() {
  const [courses, batches] = await Promise.all([getCourses(), getHomeBatches(3)]);
  const offline = courses.filter((c) => c.category === "offline");
  const online = courses.filter((c) => c.category === "online");

  return (
    <>
      <PageHero eyebrow="Admission" title="Join Explotar IELTS Academy" crumb="Admission" description="Pick a course, send your details and our team will confirm your batch." />

      {/* How it works */}
      <section className="container-page -mt-2 pt-8 sm:pt-10">
        <ol className="grid grid-cols-3 gap-2 sm:gap-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center sm:flex-row sm:items-start sm:gap-3 sm:p-4 sm:text-left">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white sm:h-9 sm:w-9">{i + 1}</span>
              <div>
                <p className="text-[13px] font-bold leading-snug text-slate-900 sm:text-base">{s.title}</p>
                <p className="hidden text-sm text-slate-600 sm:block">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 lg:py-14">
        <div className="min-w-0 space-y-10">
          {batches.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-950">Upcoming batches</h2>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">Admission open</span>
              </div>
              <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
                {batches.map((b) => (
                  <li key={b.id} className="w-[78%] shrink-0 snap-start rounded-2xl sm:w-auto border border-slate-200 bg-gradient-to-br from-white to-rose-50/50 p-4">
                    <p className="font-bold leading-snug text-slate-900">{b.name}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-primary"><CalendarDays size={14} aria-hidden /> {b.startsOn}</p>
                    <p className="mt-1 text-sm text-slate-600">{[b.schedule, b.time].filter(Boolean).join(" · ")}</p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{b.mode === "online" ? "Online" : "Offline"}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {[
            { title: "Classroom courses", sub: "At our Sreemangal campus", list: offline, Icon: School },
            { title: "Online courses", sub: "Live classes from anywhere", list: online, Icon: Laptop },
          ].map(({ title, sub, list, Icon }) =>
            list.length ? (
              <div key={title}>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Icon size={22} className="text-primary" aria-hidden />
                    <div>
                      <h2 className="text-xl font-bold text-slate-950">{title}</h2>
                      <p className="text-sm text-slate-500">{sub}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-slate-500">{list.length} courses</span>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2">{list.map((c) => <CourseCard key={c.id} c={c} />)}</ul>
              </div>
            ) : null
          )}

          {courses.length === 0 && (
            <p className="flex items-center gap-2 rounded-2xl border border-dashed p-6 text-slate-600"><BookOpen size={18} aria-hidden /> Courses will be listed here soon.</p>
          )}
        </div>

        {/* Form: sticky beside the courses on large screens */}
        <aside id="apply" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
            <div className="bg-primary px-6 py-5 text-white">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-rose-100">Request admission</p>
              <h2 className="mt-1 font-bangla text-2xl font-bold">ভর্তির জন্য আবেদন করুন</h2>
              <p className="mt-1 text-sm text-rose-50">Free counseling. No payment now.</p>
            </div>
            <div className="p-6">
              <CounselingForm />
              <ul className="mt-5 space-y-1.5 text-sm text-slate-600">
                {["Personal guidance on the right course", "Batch confirmed by phone", "Pay only after you decide"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" aria-hidden /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 border-t border-slate-100 text-sm font-semibold">
              <a href={`tel:${site.phoneIntl}`} className="flex min-h-12 items-center justify-center gap-2 text-slate-700 hover:bg-slate-50">
                <Phone size={16} aria-hidden /> Call us
              </a>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 border-l border-slate-100 text-emerald-700 hover:bg-emerald-50">
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
