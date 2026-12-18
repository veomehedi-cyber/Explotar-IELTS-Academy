import Link from "next/link";
import { Phone } from "lucide-react";
import { OwnBottomBar } from "@/components/ui/own-bottom-bar";
import { site } from "@/lib/site";
import { courseHref, type CourseDetailData, type CourseSummary } from "@/lib/content/courses";
import { videoSource } from "@/lib/video";
import { VideoEmbed } from "@/components/ui/video-embed";
import { CourseFeeBlock, FeeInline } from "./course-fee";
import { ReviewForm } from "./review-form";
export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-primary">{course.cityLabel || "Online"}</p>
      <h3 className="mt-2 text-xl font-bold text-slate-900">{course.title}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {course.duration} · {course.classCount}
      </p>
      {course.price === "Contact us" ? (
        <p className="mt-4 text-sm font-semibold text-slate-600">Course fee: contact us</p>
      ) : (
        <p className="mt-4 text-lg font-bold">
          <FeeInline fee={course.fee} />
          {course.fee.discounted != null && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 align-middle text-xs font-bold text-emerald-700">Offer</span>}
        </p>
      )}
      <Link
        href={courseHref(course)}
        className="mt-5 inline-flex min-h-tap items-center rounded-full bg-primary px-5 text-sm font-semibold text-white"
      >
        View course
      </Link>
    </article>
  );
}
export function CourseDetail({ course }: { course: CourseDetailData }) {
  const enrollHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("I want to enroll in " + course.title + (course.cityLabel ? ` (${course.cityLabel})` : ""))}`;
  return (
    <div className="container-page py-6 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <section className="rounded-3xl bg-slate-950 px-5 py-8 text-white sm:px-10 sm:py-10">
            <p className="text-sm font-semibold text-rose-300">{course.cityLabel || "Online course"}</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-slate-300">{course.description}</p>
            <div className="mt-6">
              <CourseFeeBlock fee={course.fee} dark />
            </div>
            {(course.seatsLeft != null || course.batchSize != null) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {course.seatsLeft != null && (
                  <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${course.seatsLeft <= 5 ? "bg-primary text-white" : "bg-white/15 text-white"}`}>
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" aria-hidden />
                    {course.seatsLeft === 0 ? "Seats full" : `Only ${course.seatsLeft} seat${course.seatsLeft === 1 ? "" : "s"} left`}
                  </span>
                )}
                {course.batchSize != null && (
                  <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold text-white">Batch size: {course.batchSize} students</span>
                )}
              </div>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ["Duration", course.duration],
                ["Classes", course.classCount],
                ["Schedule", course.schedule],
              ].map(([label, value]) => (
                <div key={label} className={`rounded-xl bg-white/10 p-4 ${label === "Schedule" ? "col-span-2 sm:col-span-1" : ""}`}>
                  <p className="text-sm text-slate-300">{label}</p>
                  <p className="mt-1 font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </section>
          {videoSource(course.introVideoUrl) && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">Course introduction</h2>
              <div className="mt-4">
                <VideoEmbed source={videoSource(course.introVideoUrl)!} title={`${course.title}: introduction`} />
              </div>
            </section>
          )}
          {course.learning.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">What’s included</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.learning.map((item) => (
                  <li key={item} className="rounded-xl border p-4 text-slate-700">
                    <span className="mr-2 text-primary">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {course.syllabus.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">Modules &amp; classes</h2>
              <div className="mt-4 space-y-3">
                {course.syllabus.map((unit, i) => (
                  <details key={unit.title} className="rounded-xl border px-4 py-1.5" open={i === 0}>
                    <summary className="font-semibold">{unit.title}</summary>
                    <ul className="mb-3 mt-1 list-disc space-y-2 pl-5 text-slate-600">
                      {unit.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          )}
          {course.instructors.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">Instructor</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {course.instructors.map((person) => (
                  <article key={person.name} className="rounded-2xl border p-5">
                    <h3 className="font-bold">{person.name}</h3>
                    <p className="mt-1 text-sm text-primary">{person.role}</p>
                    <p className="mt-3 leading-7 text-slate-600">{person.bio}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
          <section className="mt-10">
            <h2 className="text-2xl font-bold">Upcoming batch dates</h2>
            <ul className="mt-4 space-y-2">
              {course.batchDates.map((date) => (
                <li key={date} className="rounded-xl bg-slate-50 p-4">
                  {date}
                </li>
              ))}
            </ul>
          </section>
          <section className="mt-10" id="reviews">
            <h2 className="text-2xl font-bold">Student reviews</h2>
            {course.reviews.length > 0 ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {course.reviews.map((review, i) => (
                  <blockquote key={`${review.name}-${i}`} className="rounded-2xl border p-5">
                    <p className="font-semibold text-amber-500">{review.score}</p>
                    <p className="mt-2 leading-7 text-slate-600">“{review.text}”</p>
                    <footer className="mt-3 text-sm font-semibold">{review.name}</footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-slate-600">No reviews yet. Be the first to share your experience.</p>
            )}
            <div className="mt-5">
              <ReviewForm courseId={course.id} courseTitle={course.title} />
            </div>
          </section>
          {course.faqs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">Frequently asked questions</h2>
              <div className="mt-4 space-y-3">
                {course.faqs.map((faq) => (
                  <details key={faq.question} className="rounded-xl border px-4 py-1.5">
                    <summary className="font-semibold">{faq.question}</summary>
                    <p className="mb-3 mt-1 leading-7 text-slate-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
        {/* Desktop: sticky enrol card beside the content. */}
        <aside className="hidden lg:sticky lg:top-28 lg:block lg:h-fit">
          <div className="rounded-2xl border bg-white p-6 shadow-lg">
            <p className="text-sm text-slate-600">Course fee</p>
            <div className="mt-1"><CourseFeeBlock fee={course.fee} countdown={false} /></div>
            {course.seatsLeft != null && <p className="mt-3 text-sm font-bold text-primary">{course.seatsLeft === 0 ? "Seats full" : `Only ${course.seatsLeft} seats left`}</p>}
            <p className="mt-3 text-sm text-slate-600">
              {course.duration} · {course.classCount}
            </p>
            <a href={enrollHref} target="_blank" rel="noreferrer" className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-primary px-5 font-semibold text-white hover:bg-rose-700">
              Enroll Now
            </a>
            <p className="mt-3 text-center text-sm text-slate-600">Contact our team to confirm availability.</p>
          </div>
        </aside>
        {/* Phones and tablets: fixed bar with the price and the Enroll button. */}
        <OwnBottomBar />
        <div className="hide-on-keyboard fixed inset-x-0 bottom-0 z-[45] border-t border-slate-200 bg-white pb-safe-b shadow-[0_-6px_20px_rgba(15,23,42,.08)] lg:hidden">
          <div className="container-page flex h-16 items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-600">Course fee</p>
              <p className="truncate text-xl font-bold leading-tight text-slate-950"><FeeInline fee={course.fee} /></p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a href={`tel:${site.phoneIntl}`} aria-label="Call us" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 text-slate-700">
                <Phone size={20} aria-hidden />
              </a>
              <a href={enrollHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 font-semibold text-white active:bg-rose-700">
                Enroll Now
              </a>
            </div>
          </div>
        </div>
      </div>
      {course.related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Related courses</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {course.related.map((r) => (
              <Link key={r.href} href={r.href} className="flex min-h-tap items-center rounded-xl border p-5 font-semibold hover:border-primary">
                {r.label}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
