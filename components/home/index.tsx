// Home page sections. Rendered on the server (no animation library): only the story
// carousel and the counseling form ship JavaScript to the browser.
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Briefcase, GraduationCap, Zap, Globe2, Mail, MapPin, MessageCircle, Phone, Play, Smartphone, Star } from "lucide-react";
import { studyDestinations } from "@/data/home";
import { CounselingForm } from "@/components/forms/counseling-form";
import { SwipeCarousel } from "@/components/ui/swipe-carousel";
import { courseHref, type CourseSummary, type HomeBatch } from "@/lib/content/courses";
import { HOME_BATCH_DEFAULTS, type HomeBatchSection } from "@/lib/content/settings";
import type { Review, Story } from "@/lib/content/success-stories";
import type { Testimonial } from "@/lib/content/testimonials";
import { VideoCard } from "@/components/testimonials/video-card";
import { BLUR_PLACEHOLDER } from "@/lib/image";
import founderPhoto from "@/public/brand/founder.webp";
import { site } from "@/lib/site";

const btnPrimary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white shadow-soft hover:bg-rose-700";
const btnOutline = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-7 font-semibold text-slate-800 hover:border-primary";

function SectionTitle({ eyebrow, title, desc, dark }: { eyebrow: string; title: string; desc?: string; dark?: boolean }) {
  return (
    <div className="reveal mx-auto mb-8 max-w-2xl text-center sm:mb-10">
      <p className={`text-sm font-bold uppercase tracking-[.16em] ${dark ? "text-rose-300" : "text-primary"}`}>{eyebrow}</p>
      <h2 className={`mt-3 font-bangla text-3xl font-bold tracking-tight sm:text-4xl ${dark ? "text-white" : "text-slate-950"}`}>{title}</h2>
      {desc && <p className={`mt-3 leading-7 ${dark ? "text-slate-300" : "text-slate-600"}`}>{desc}</p>}
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero-stage relative isolate overflow-hidden bg-white">
      {/* Background: soft colour glows, a fine grid that fades out at the edges, and a light sweep. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-glow absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-rose-200/60 blur-3xl" />
        <div className="hero-glow hero-glow-2 absolute -right-32 top-10 h-[30rem] w-[30rem] rounded-full bg-sky-100/80 blur-3xl" />
        <div className="hero-glow absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-amber-100/60 blur-3xl" />
        <div className="hero-grid absolute inset-0" />
        <div className="hero-sweep absolute inset-y-0 -left-1/2 w-1/2" />
      </div>

      <div className="container-page flex flex-col items-center py-14 text-center sm:py-20 lg:min-h-[600px] lg:justify-center lg:py-24">
        {/* Phones: slim tagline without a box. */}
        <div className="hero-in flex w-full max-w-xs flex-col items-center sm:hidden" style={{ animationDelay: "60ms" }}>
          <p className="flex w-full items-center gap-3 text-[11px] font-bold uppercase tracking-[.22em] text-primary">
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-300" />
            Trusted &amp; Stress-Free
            <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-300" />
          </p>
          <p className="mt-1.5 text-sm font-medium text-slate-600">Online &amp; Offline English Learning</p>
        </div>
        <p className="hero-in hidden max-w-xl items-start gap-2 rounded-full border sm:inline-flex border-rose-200 bg-white/80 px-4 py-2 text-sm font-semibold leading-6 text-rose-800 shadow-sm backdrop-blur" style={{ animationDelay: "60ms" }}>
          <span aria-hidden className="relative mt-2 flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
            <span className="relative h-2 w-2 rounded-full bg-primary" />
          </span>
          A Trusted &amp; Stress-Free Platform for Online &amp; Offline English Learning
        </p>
        <h1 lang="bn" className="mt-7 font-bangla text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance] sm:text-6xl lg:leading-[1.25]">
          <span className="hero-in block" style={{ animationDelay: "220ms" }}>অপেক্ষা নয়, প্রস্তুতি নিন।</span>
          <span className="hero-in hero-shine mt-1 block bg-gradient-to-r from-primary via-rose-500 to-primary bg-clip-text text-transparent" style={{ animationDelay: "420ms" }}>
            আপনার স্বপ্নের পথে এগিয়ে&nbsp;যান!
          </span>
        </h1>
        <p lang="bn" className="hero-in mt-6 max-w-2xl font-bangla text-lg leading-8 text-slate-600 sm:text-xl" style={{ animationDelay: "620ms" }}>
          সঠিক গাইডলাইন, অভিজ্ঞ প্রশিক্ষক ও পরিকল্পিত অনুশীলনে গড়ে তুলুন নিজের ইংরেজি দক্ষতা ও আত্মবিশ্বাস।
        </p>
        <div className="hero-in mt-8 grid w-full max-w-sm gap-3 sm:flex sm:max-w-none sm:justify-center" style={{ animationDelay: "800ms" }}>
          <Link href="/admission" className={btnPrimary}>
            Admission Open <ArrowRight size={17} aria-hidden />
          </Link>
          <Link href="/mock-test" className={btnOutline}>
            <Play size={16} aria-hidden /> Free Mock Test
          </Link>
        </div>
        <div className="hero-in mt-8 flex items-center gap-3 text-left text-sm text-slate-600" style={{ animationDelay: "960ms" }}>
          <span className="flex -space-x-2" aria-hidden>
            {["bg-rose-300", "bg-amber-200", "bg-sky-200"].map((c) => (
              <span key={c} className={`h-8 w-8 rounded-full border-2 border-white ${c}`} />
            ))}
          </span>
          <span>
            <b className="text-slate-900">Join aspiring students</b>
            <br />
            Online &amp; classroom learning
          </span>
        </div>
      </div>
    </section>
  );
}

const BATCH_COLS = ["", "lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3"];

export function BatchSchedule({ batches, settings = HOME_BATCH_DEFAULTS }: { batches: HomeBatch[]; settings?: HomeBatchSection }) {
  if (!settings.enabled || !batches.length) return null;
  return (
    <section className="container-page py-8 sm:py-12" aria-labelledby="batch-schedule-title">
      <div className="reveal overflow-hidden rounded-3xl bg-primary p-5 text-white shadow-soft sm:p-8 lg:p-10">
        <div className="flex items-start justify-between gap-3">
          {settings.eyebrow && <p className="text-xs font-extrabold uppercase tracking-[.14em] sm:text-sm">{settings.eyebrow}</p>}
          {settings.badge && (
            <span className="ml-auto shrink-0 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-950 sm:text-xs">
              {settings.badge}
            </span>
          )}
        </div>
        <h2 id="batch-schedule-title" className="mt-3 font-bangla text-2xl font-bold sm:text-4xl">{settings.title}</h2>
        {settings.subtitle && <p className="mt-1.5 text-sm text-rose-50 sm:text-base">{settings.subtitle}</p>}

        <ul className={`mt-5 divide-y divide-slate-200 rounded-2xl bg-white text-slate-700 sm:mt-7 lg:grid lg:divide-x lg:divide-y-0 ${BATCH_COLS[Math.min(batches.length, 3)]}`}>
          {batches.map((b) => (
            <li key={b.id} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <Link href={b.href} className="font-bold leading-snug text-slate-900 hover:text-primary">{b.name}</Link>
                {settings.statusLabel && (
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">{settings.statusLabel}</span>
                )}
              </div>
              <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-sm">
                <dt className="text-slate-500">Starting:</dt><dd className="font-semibold text-slate-800">{b.startsOn}</dd>
                {b.schedule && <><dt className="text-slate-500">Schedule:</dt><dd>{b.schedule}</dd></>}
                {b.time && <><dt className="text-slate-500">Time:</dt><dd>{b.time}</dd></>}
                <dt className="text-slate-500">Mode:</dt><dd>{b.mode === "online" ? "Online" : "Offline"}</dd>
              </dl>
            </li>
          ))}
        </ul>

        {settings.buttonText && (
          <Link href={settings.buttonLink || "/admission"} className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-extrabold uppercase tracking-wide text-primary hover:bg-rose-50 sm:mx-auto sm:mt-7 sm:max-w-md">
            {settings.buttonText} <ArrowRight size={17} aria-hidden />
          </Link>
        )}
        {settings.footnote && <p className="mt-3 text-center text-xs text-rose-50 sm:text-sm">{settings.footnote}</p>}
      </div>
    </section>
  );
}

const IELTS_COURSES = [
  { title: "Comprehensive IELTS Course", desc: "Complete IELTS preparation from Basic to Advanced.", href: "/sreemangal/comprehensive-ielts", Icon: GraduationCap },
  { title: "Standard IELTS Course", desc: "Systematic preparation covering all four IELTS modules.", href: "/sreemangal/standard-ielts", Icon: BookOpen },
  { title: "IELTS Crash Course", desc: "Focused preparation for candidates with limited time.", href: "/sreemangal/ielts-crash-course", Icon: Zap },
  { title: "IELTS Professional Course", desc: "Flexible IELTS preparation for busy professionals.", href: "/sreemangal/ielts-professionals", Icon: Briefcase },
];

export function IeltsCourses() {
  return (
    <section className="container-page py-12 sm:py-16">
      <SectionTitle eyebrow="Explotar IELTS Academy" title="আমাদের IELTS কোর্সসমূহ" desc="Find the right course for your IELTS goals. Structured learning, expert guidance and personalized support to help you achieve your target band." />
      <ul className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2">
        {IELTS_COURSES.map(({ title, desc, href, Icon }) => (
          <li key={title} className="reveal">
            <Link href={href} className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-soft sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-primary transition group-hover:bg-primary group-hover:text-white">
                <Icon size={24} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold uppercase tracking-wide text-slate-950">{title}</span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">{desc}</span>
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200 transition group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600">
                  Explore Course <ArrowRight size={15} aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export function SuccessStories({ stories }: { stories: Story[] }) {
  if (!stories.length) return null;
  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="container-page">
        <SectionTitle eyebrow="Student success" title="তাদের সাফল্য, আমাদের অনুপ্রেরণা" desc="Real milestones from learners working toward their global goals." />
        <SwipeCarousel label="Student success stories" itemClassName="w-[82%] sm:w-[48%]">
          {stories.map((s) => (
            <article key={s.id} className="h-full overflow-hidden rounded-2xl bg-white shadow-soft">
              <div className="relative h-56">
                {s.image ? (
                  <Image src={s.image} alt={`${s.name} – IELTS band ${s.score.toFixed(1)}`} fill sizes="(min-width: 768px) 33vw, 82vw" placeholder="blur" blurDataURL={BLUR_PLACEHOLDER} className="object-cover" />
                ) : (
                  <div aria-hidden className="grid h-full w-full place-items-center bg-gradient-to-br from-rose-100 via-rose-50 to-white text-6xl font-bold text-primary">
                    {initials(s.name)}
                  </div>
                )}
              </div>
              <div className="flex items-end justify-between gap-3 p-5">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{s.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{s.detail}</p>
                </div>
                <span className="shrink-0 rounded-xl bg-rose-50 px-3 py-2 text-2xl font-extrabold text-primary">{s.score.toFixed(1)}</span>
              </div>
            </article>
          ))}
        </SwipeCarousel>
        <div className="mt-6 text-center">
          <Link href="/success-stories" className="inline-flex min-h-tap items-center gap-2 font-semibold text-primary">
            See all results <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function VideoReviews({ videos }: { videos: Testimonial[] }) {
  if (!videos.length) return null;
  return (
    <section className="container-page py-12 sm:py-16">
      <SectionTitle eyebrow="Video reviews" title="শিক্ষার্থীদের মুখেই শুনুন" desc="Real students share their IELTS and Spoken English journey with Explotar." />
      <SwipeCarousel label="Student video reviews" itemClassName="w-[72%] sm:w-[45%]" gridClassName="md:grid md:grid-cols-4 md:gap-5">
        {videos.map((t) => <VideoCard key={t.id} t={t} />)}
      </SwipeCarousel>
      <div className="mt-6 text-center">
        <Link href="/success-stories#reviews" className="inline-flex min-h-tap items-center gap-2 font-semibold text-primary">
          See all reviews <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}

export function Awards() {
  return (
    <section className="container-page py-12 sm:py-16">
      <SectionTitle eyebrow="Awards & recognition" title="স্বীকৃতি ও অর্জনের পথে" desc="Committed to quality learning, student support and trusted IELTS preparation." />
      <div className="grid gap-4 sm:grid-cols-3">
        {["Quality learning experience", "Student-centered guidance", "Trusted preparation community"].map((x) => (
          <div key={x} className="reveal rounded-2xl border border-slate-100 p-6 text-center shadow-soft">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-primary">
              <Star aria-hidden />
            </div>
            <p className="mt-4 font-semibold text-slate-800">{x}</p>
            <p className="mt-2 text-sm text-slate-600">Awards and recognitions details coming soon</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Founder() {
  return (
    <section className="bg-rose-50/70 py-12 sm:py-16">
      <div className="container-page grid items-start gap-8 md:grid-cols-[.8fr_1.2fr] md:gap-12">
        <div className="reveal mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-white p-3 shadow-soft md:sticky md:top-28">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white">
            <Image
              src={founderPhoto}
              alt="Ashadur Rahman Ahsan, founder of Explotar IELTS Academy"
              fill
              sizes="(min-width: 768px) 360px, 90vw"
              placeholder="blur"
              className="object-cover object-top"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <span className="inline-block rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-[.16em]">Founder</span>
              <p className="mt-2 text-2xl font-bold leading-tight tracking-tight drop-shadow">Ashadur Rahman Ahsan</p>
              <p className="text-sm text-white/85">Explotar IELTS Academy</p>
            </div>
          </div>
        </div>
        <div className="reveal">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">A message from our founder</p>
          <h2 lang="bn" className="mt-3 font-bangla text-3xl font-bold text-slate-950">লেগে থাকার মাঝেই কামিয়াবি!</h2>
          <blockquote lang="bn" className="mt-5 space-y-4 border-l-4 border-primary pl-5 font-bangla text-lg leading-8 text-slate-700">
            <p>
              আমি বিশ্বাস করি, যারা ধৈর্য হারায় না, যারা একই লক্ষ্যের পেছনে নিরলসভাবে চেষ্টা চালিয়ে যায় এবং শেখার প্রতি বিরক্ত হয় না,
              দিনশেষে সফলতা তাদের কাছেই ধরা দেয়।
            </p>
            <p>
              প্রস্তুতিতে ধারাবাহিকতা থাকলে বিরক্ত হওয়ার সুযোগ থাকে না। কারণ, প্রতিদিনের ছোট ছোট প্রচেষ্টা একসময় বড় অর্জনে রূপ নেয়।
            </p>
            <p>
              আরেকটি বিষয় আমি গভীরভাবে বিশ্বাস করি—কম বোঝার কারণে যতটা সমস্যা হয়, অনেক সময় অতিরিক্ত বুঝতে যাওয়া কিংবা অতিরিক্ত বিশ্লেষণ
              করার কারণে তার চেয়েও বেশি জটিলতা তৈরি হয়। তাই সবকিছুকে জটিল না করে, সঠিক বিষয়টি বুঝে নিয়মিত কাজ করে যাওয়াই বুদ্ধিমানের কাজ।
            </p>
            <p>
              আমার কাছে সফলতা মানে শুধু একটি কাঙ্ক্ষিত ফলাফল অর্জন নয়; বরং ধৈর্য, শৃঙ্খলা, আত্মবিশ্বাস এবং ধারাবাহিক প্রচেষ্টার মাধ্যমে
              প্রতিদিন নিজেকে আগের দিনের চেয়ে একটু ভালো করে গড়ে তোলা।
            </p>
            <p className="font-semibold text-slate-900">স্বপ্ন দেখুন, প্রস্তুতি নিন, লেগে থাকুন। সফলতা একদিন আপনার প্রচেষ্টার গল্প বলবে।</p>
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <span aria-hidden className="h-px w-10 bg-primary" />
            <div>
              <p className="text-lg font-bold text-slate-900">Ashadur Rahman Ahsan</p>
              <p className="text-sm text-slate-600">Founder, Explotar IELTS Academy</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OfflineCourses({ courses }: { courses: CourseSummary[] }) {
  if (!courses.length) return null;
  return (
    <section className="container-page py-12 sm:py-16">
      <SectionTitle eyebrow="Classroom courses" title="কাছের ক্যাম্পাসে শুরু করুন প্রস্তুতি" desc="Choose a classroom learning experience in your preferred city." />
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
        {courses.map((c) => (
          <Link key={courseHref(c)} href={courseHref(c)} className="reveal group block rounded-2xl border border-slate-100 bg-white p-6 shadow-soft transition hover:border-primary">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800">
                <MapPin size={13} aria-hidden /> {c.cityLabel}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold leading-snug">{c.title}</h3>
            <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-600">
              <span className="rounded-lg bg-slate-50 px-3 py-1.5">{c.duration}</span>
              <span className="rounded-lg bg-slate-50 px-3 py-1.5">{c.classCount}</span>
            </div>
            <span className="mt-5 inline-flex min-h-tap items-center gap-2 font-semibold text-primary">
              View Details <ArrowRight size={16} aria-hidden className="transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function StudyAbroad() {
  return (
    <section className="bg-slate-950 py-12 text-white sm:py-16">
      <div className="container-page">
        <SectionTitle dark eyebrow="Study abroad" title="আপনার গন্তব্য, আমাদের গাইডলাইন" desc="Explore study opportunities and get support through your next steps." />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {studyDestinations.map((d) => (
            <li key={d} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
              <Globe2 className="mx-auto text-rose-300" aria-hidden />
              <p className="mt-3 font-bold">{d}</p>
              <p className="mt-1 text-sm text-slate-400">Study guidance</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link href="/contact" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold">
            Explore services <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ReviewCard({ r, hidden }: { r: Review; hidden?: boolean }) {
  return (
    <article aria-hidden={hidden || undefined} className="h-full w-[80vw] max-w-[300px] rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:w-72">
      <div className="flex gap-1 text-amber-400" role="img" aria-label={`${r.rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={15} aria-hidden className={n <= r.rating ? "fill-current" : "text-slate-200"} />
        ))}
      </div>
      <p className="mt-3 leading-7 text-slate-600">“{r.text}”</p>
      <p className="mt-3 font-semibold text-slate-900">{r.name}</p>
    </article>
  );
}

export function Reviews({ reviews, average }: { reviews: Review[]; average: number | null }) {
  if (!reviews.length) return null;
  const marquee = reviews.length > 3;
  return (
    <section className="overflow-hidden py-12 sm:py-16">
      <div className="container-page mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Student reviews</p>
          <h2 className="mt-2 font-bangla text-3xl font-bold text-slate-950">শিক্ষার্থীদের অভিজ্ঞতা</h2>
        </div>
        {average !== null && (
          <div className="flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2">
            <Star className="fill-amber-400 text-amber-400" size={18} aria-hidden />
            <b>{average.toFixed(1)}</b>
            <span className="text-sm text-slate-600">student rating</span>
          </div>
        )}
      </div>
      {/* Phones: swipe through the reviews. Desktop: slow auto-scrolling strip that pauses on hover. */}
      <div className={`snap-row px-4 ${marquee ? "md:hidden" : "md:container-page md:flex-wrap md:overflow-visible md:px-0"}`}>
        {reviews.map((r) => <ReviewCard key={r.id} r={r} />)}
      </div>
      {marquee && (
        <div className="hidden md:block">
          <div className="flex w-max gap-4 motion-safe:animate-marquee hover:[animation-play-state:paused]">
            {[...reviews, ...reviews].map((r, i) => <ReviewCard key={r.id + "-" + i} r={r} hidden={i >= reviews.length} />)}
          </div>
        </div>
      )}
    </section>
  );
}

export function Counseling() {
  return (
    <section id="free-counseling" className="container-page scroll-mt-24 py-12 sm:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-slate-100 shadow-soft lg:grid-cols-[1.2fr_.8fr]">
        <div className="p-5 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Free counseling</p>
          <h2 className="mt-3 font-bangla text-3xl font-bold text-slate-950">আপনার IELTS পরিকল্পনা নিয়ে কথা বলুন</h2>
          <p className="mt-3 text-slate-600">Fill in your details and our team will get in touch.</p>
          <CounselingForm />
        </div>
        <aside className="bg-slate-950 p-6 text-white sm:p-10">
          <h3 className="font-bangla text-2xl font-bold">যোগাযোগ করুন</h3>
          <p className="mt-3 font-bangla leading-7 text-slate-300">আমাদের টিম আপনার প্রশ্নের উত্তর দিতে প্রস্তুত।</p>
          <div className="mt-6 space-y-2">
            <a href={`tel:${site.phoneIntl}`} className="flex min-h-tap items-center gap-3 hover:text-rose-200">
              <Phone className="shrink-0 text-rose-300" aria-hidden /> {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="flex min-h-tap items-center gap-3 break-all hover:text-rose-200">
              <Mail className="shrink-0 text-rose-300" aria-hidden /> {site.email}
            </a>
            <p className="flex gap-3 py-2 font-bangla">
              <MapPin className="shrink-0 text-rose-300" aria-hidden />
              {site.addressBn}
            </p>
          </div>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 font-semibold text-white hover:bg-emerald-800 sm:w-auto">
            <MessageCircle size={18} aria-hidden /> Chat on WhatsApp
          </a>
        </aside>
      </div>
    </section>
  );
}

export function AppPromo() {
  return (
    <section className="container-page pb-12 sm:pb-20">
      <div className="reveal grid items-center gap-8 rounded-3xl bg-rose-50 p-6 sm:p-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Learn on the go</p>
          <h2 className="mt-3 font-bangla text-3xl font-bold text-slate-950">প্রস্তুতি থাকুক আপনার হাতেই</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Practice anywhere with our mobile learning experience. Tip: open this site in your phone browser and choose
            “Add to Home screen” to use it like an app.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {["Google Play", "App Store"].map((s) => (
              <span key={s} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-white">
                <Smartphone size={18} aria-hidden /> {s} <span className="text-xs text-slate-400">soon</span>
              </span>
            ))}
          </div>
          <dl className="mt-7 grid grid-cols-3 gap-4">
            {[["4 Skills", "Focused practice"], ["Anytime", "Flexible learning"], ["One goal", "Your best score"]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xl font-bold text-slate-950 sm:text-2xl">{k}</dt>
                <dd className="text-sm text-slate-600">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div aria-hidden className="mx-auto hidden h-64 w-64 place-items-center rounded-[2.5rem] bg-white shadow-soft sm:grid">
          <div className="grid h-48 w-48 place-items-center rounded-[2rem] bg-primary text-white">
            <BookOpen size={72} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomeSections({ stories, offlineCourses, reviews, rating, videos = [], batches = [], batchSection }: { stories: Story[]; offlineCourses: CourseSummary[]; reviews: Review[]; rating: number | null; videos?: Testimonial[]; batches?: HomeBatch[]; batchSection?: HomeBatchSection }) {
  return (
    <>
      <Hero />
      <BatchSchedule batches={batches} settings={batchSection} />
      <IeltsCourses />
      <SuccessStories stories={stories} />
      <VideoReviews videos={videos} />
      <Awards />
      <Founder />
      <OfflineCourses courses={offlineCourses} />
      <StudyAbroad />
      <Reviews reviews={reviews} average={rating} />
      <Counseling />
      <AppPromo />
    </>
  );
}
