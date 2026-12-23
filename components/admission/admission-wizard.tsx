"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Copy, ImagePlus, Loader2, MessageCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DISTRICTS } from "@/data/districts";
import { longDate, PAYMENT_METHODS, taka, type AdmissionCourse, type AdmissionSettings, type PaymentMethodId } from "@/lib/content/admission";
import { site } from "@/lib/site";

const STORAGE_KEY = "explotar_admission_v1";
const EDUCATION = ["SSC", "HSC", "Diploma", "Bachelor's / Honours", "Master's", "Other"];
const PROFESSIONS: [string, string][] = [["student", "শিক্ষার্থী"], ["job", "চাকরিজীবী"], ["business", "ব্যবসায়ী"], ["homemaker", "গৃহিণী"], ["other", "অন্যান্য"]];
const LEVELS = ["একদম শুরু থেকে (Beginner)", "মোটামুটি পারি (Intermediate)", "ভালো পারি (Advanced)", "আগে IELTS দিয়েছি"];
const ACCOUNT_ACTION: Record<string, string> = { personal: "Send Money", agent: "Cash Out", merchant: "Payment" };

type Form = {
  full_name: string; email: string; phone: string; education: string; profession: string;
  location: "bangladesh" | "abroad"; district: string; country: string;
  course_id: string; batch_id: string; module: string; current_level: string; referred_by: string;
  payment_method: PaymentMethodId | ""; payment_type: "send_money" | "agent" | "";
  sender_number: string; transaction_id: string; agent_last4: string; amount_paid: string; agree: boolean;
};

const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100";
const STEP_TITLES = ["ব্যক্তিগত তথ্য", "কোর্স নির্বাচন", "পেমেন্ট তথ্য"];

function Label({ children, required, htmlFor }: { children: React.ReactNode; required?: boolean; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-800">{children}{required && <span className="text-primary"> *</span>}</label>;
}
function Err({ msg }: { msg?: string }) {
  return msg ? <p role="alert" className="mt-1.5 text-sm text-rose-700">{msg}</p> : null;
}

export function AdmissionWizard({ courses, settings, methods, initialCourseId, prefill, signedIn }: {
  courses: AdmissionCourse[];
  settings: AdmissionSettings;
  methods: PaymentMethodId[];
  initialCourseId: string;
  prefill: { full_name: string; email: string; phone: string; district: string };
  signedIn: boolean;
}) {
  const empty: Form = {
    full_name: prefill.full_name, email: prefill.email, phone: prefill.phone, education: "", profession: "",
    location: "bangladesh", district: prefill.district, country: "",
    course_id: initialCourseId, batch_id: "", module: "", current_level: "", referred_by: "",
    payment_method: methods.length === 1 ? methods[0] : "", payment_type: "",
    sender_number: "", transaction_id: "", agent_last4: "", amount_paid: "", agree: false,
  };
  const [f, setF] = useState<Form>(empty);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // Restore an unfinished form (kept for 24 hours), but keep the course chosen from the link.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { t: number; f: Partial<Form>; step: number };
      if (Date.now() - saved.t > 86_400_000) return localStorage.removeItem(STORAGE_KEY);
      setF((cur) => ({ ...cur, ...saved.f, course_id: cur.course_id, agree: false }));
      if (saved.f.course_id === initialCourseId && saved.step > 1) setStep(Math.min(saved.step, 3));
    } catch { /* storage unavailable */ }
  }, [initialCourseId]);
  useEffect(() => {
    if (done) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ t: Date.now(), f, step })); } catch { /* ignore */ }
  }, [f, step, done]);

  const course = courses.find((c) => c.id === f.course_id) ?? courses[0];
  const batch = course.batches.find((b) => b.id === f.batch_id) ?? null;
  const isIelts = /ielts/i.test(course.title);
  const method = PAYMENT_METHODS.find((m) => m.id === f.payment_method);
  const account = method ? settings.methods[method.id] : null;
  const payNow = course.payNow;

  useEffect(() => {
    // Keep the batch valid for the chosen course; pick the only one automatically.
    setF((cur) => {
      if (course.batches.some((b) => b.id === cur.batch_id)) return cur;
      return { ...cur, batch_id: course.batches.length === 1 ? course.batches[0].id : "" };
    });
  }, [course]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((cur) => ({ ...cur, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (f.full_name.trim().length < 2) e.full_name = "আপনার পূর্ণ নাম লিখুন।";
      if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "সঠিক ইমেইল লিখুন।";
      if (!/^01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, "").replace(/^\+?88/, ""))) e.phone = "১১ সংখ্যার মোবাইল নাম্বার দিন (01XXXXXXXXX)।";
      if (!f.education) e.education = "শিক্ষাগত যোগ্যতা বেছে নিন।";
      if (!f.profession) e.profession = "পেশা বেছে নিন।";
      if (f.location === "bangladesh" && !f.district) e.district = "জেলা বেছে নিন।";
      if (f.location === "abroad" && f.country.trim().length < 2) e.country = "দেশের নাম লিখুন।";
    }
    if (s === 2) {
      if (course.batches.length > 1 && !f.batch_id) e.batch_id = "একটি ব্যাচ বেছে নিন।";
      if (isIelts && !f.module) e.module = "মডিউল বেছে নিন।";
    }
    if (s === 3) {
      if (!f.payment_method) e.payment_method = "পেমেন্ট মেথড বেছে নিন।";
      if (!f.payment_type) e.payment_type = "কীভাবে টাকা পাঠিয়েছেন তা বেছে নিন।";
      if (f.payment_type === "send_money") {
        if (!/^01[3-9]\d{8}$/.test(f.sender_number.replace(/[\s-]/g, ""))) e.sender_number = "যে নাম্বার থেকে পাঠিয়েছেন সেটি লিখুন।";
        if (f.transaction_id.trim().length < 6) e.transaction_id = "Transaction ID লিখুন।";
      }
      if (f.payment_type === "agent" && !/^\d{4}$/.test(f.agent_last4)) e.agent_last4 = "এজেন্ট নাম্বারের শেষ ৪টি সংখ্যা লিখুন।";
      if (!/^\d{2,7}$/.test(f.amount_paid)) e.amount_paid = "কত টাকা পাঠিয়েছেন লিখুন।";
      if (!file) e.file = "পেমেন্টের স্ক্রিনশট দিন।";
      if (!f.agree) e.agree = "নিশ্চিত করতে টিক দিন।";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const go = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const next = () => validate(step) && go(step + 1);

  function pickFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return setErrors((e) => ({ ...e, file: "শুধু PNG, JPG বা WEBP ছবি দিন।" }));
    if (file.size > 5 * 1024 * 1024) return setErrors((e) => ({ ...e, file: "ছবির সাইজ ৫MB-এর কম হতে হবে।" }));
    setFile(file);
    setPreview(URL.createObjectURL(file));
    setErrors((e) => ({ ...e, file: "" }));
  }

  async function submit() {
    if (!validate(3) || !file || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const supabase = createClient();
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `proofs/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("payment-proofs").upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) throw new Error("স্ক্রিনশট আপলোড হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।");
      const { data, error } = await supabase.rpc("submit_admission", {
        p: {
          ...f,
          phone: f.phone.replace(/[\s-]/g, "").replace(/^\+?88/, ""),
          district: f.location === "bangladesh" ? f.district : "",
          country: f.location === "abroad" ? f.country : "",
          module: isIelts ? f.module : "",
          sender_number: f.payment_type === "send_money" ? f.sender_number : "",
          agent_last4: f.payment_type === "agent" ? f.agent_last4 : "",
          screenshot_path: path,
        },
      });
      if (error) throw new Error(/not open/i.test(error.message) ? "এই কোর্সে এখন ভর্তি বন্ধ।" : error.code === "54000" ? "এই নম্বর থেকে কয়েকটি আবেদন জমা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন বা WhatsApp করুন।" : "আবেদন জমা হয়নি। আবার চেষ্টা করুন বা WhatsApp করুন।");
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      setDone(String(data));
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "কিছু একটা সমস্যা হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  }

  const summary = useMemo(() => (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-rose-700 p-5 text-white shadow-soft sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-rose-100">আপনার কোর্স</p>
        <p className="mt-2 font-bangla text-xl font-bold leading-snug">{course.title}</p>
        <p className="text-sm text-rose-100">{course.mode === "online" ? "Online (লাইভ ক্লাস)" : "Classroom · Sreemangal"}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-white/10 p-3"><dt className="text-rose-100">কোর্স ফি</dt><dd className="text-lg font-extrabold">{taka(course.fee)}</dd></div>
          <div className="rounded-xl bg-white/10 p-3"><dt className="text-rose-100">এখন দিতে হবে</dt><dd className="text-lg font-extrabold">{taka(payNow)}</dd></div>
          {batch && <div className="col-span-2 rounded-xl bg-white/10 p-3"><dt className="text-rose-100">ব্যাচ</dt><dd className="font-semibold">{batch.name}{batch.startsOn ? ` · শুরু ${longDate(batch.startsOn)}` : ""}</dd>{(batch.schedule || batch.time) && <dd className="text-rose-100">{[batch.schedule, batch.time].filter(Boolean).join(" · ")}</dd>}</div>}
          {batch?.deadline && <div className="col-span-2 rounded-xl bg-white p-3 text-slate-900"><dt className="text-xs font-semibold text-primary">ভর্তির শেষ দিন</dt><dd className="font-bold">{longDate(batch.deadline)}</dd></div>}
        </dl>
      </div>
      <p className="mt-3 px-1 text-center text-xs text-slate-500">সাহায্য দরকার? <a href={`https://wa.me/${site.whatsapp}`} className="font-semibold text-emerald-700">WhatsApp</a> · <a href={`tel:${site.phoneIntl}`} className="font-semibold text-slate-700">{site.phone}</a></p>
    </aside>
  ), [course, batch, payNow]);

  if (done) {
    const msg = encodeURIComponent(`Assalamu Alaikum. I applied for ${course.title}. Application no: ${done}. Name: ${f.full_name}.`);
    return (
      <section ref={top} className="container-page max-w-2xl py-14 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={36} aria-hidden /></span>
        <h1 className="mt-5 font-bangla text-3xl font-bold text-slate-950">আবেদন জমা হয়েছে!</h1>
        <p className="mt-2 text-slate-600">আপনার আবেদন নাম্বার</p>
        <p className="mt-1 inline-block rounded-2xl border-2 border-dashed border-primary px-6 py-2 text-2xl font-extrabold tracking-wider text-primary">{done}</p>
        <p className="mx-auto mt-5 max-w-md font-bangla leading-7 text-slate-700">{settings.successMessage}</p>
        <p className="mt-2 text-sm text-slate-500">আবেদন নাম্বারটি সংরক্ষণ করে রাখুন।</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/${site.whatsapp}?text=${msg}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"><MessageCircle size={18} aria-hidden /> WhatsApp-এ জানান</a>
          {signedIn ? (
            <Link href="/dashboard/courses" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 px-6 font-semibold">ড্যাশবোর্ডে দেখুন</Link>
          ) : (
            <Link href="/register" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 px-6 font-semibold">অ্যাকাউন্ট খুলুন</Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <section ref={top} className="container-page scroll-mt-24 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/admission" className="inline-flex min-h-tap items-center gap-1 text-sm font-semibold text-slate-600 hover:text-primary"><ArrowLeft size={16} aria-hidden /> সব কোর্স</Link>
        <p className="text-sm font-semibold text-slate-500">ধাপ {step} / 3</p>
      </div>

      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-3 gap-2">
        {STEP_TITLES.map((t, i) => {
          const n = i + 1; const state = n < step ? "done" : n === step ? "now" : "next";
          return (
            <li key={t}>
              <button type="button" disabled={n >= step} onClick={() => go(n)} className="w-full text-left disabled:cursor-default">
                <span className={`block h-1.5 rounded-full ${state === "next" ? "bg-slate-200" : "bg-primary"}`} />
                <span className={`mt-2 flex items-center gap-1.5 text-xs font-bold sm:text-sm ${state === "next" ? "text-slate-400" : "text-slate-900"}`}>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${state === "done" ? "bg-emerald-500 text-white" : state === "now" ? "bg-primary text-white" : "bg-slate-200 text-slate-500"}`}>{state === "done" ? <Check size={12} aria-hidden /> : n}</span>
                  <span className="font-bangla">{t}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="order-2 lg:order-1">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sm:p-8">
            {step === 1 && (
              <div className="space-y-5">
                <div><h1 className="font-bangla text-2xl font-bold">ব্যক্তিগত তথ্য</h1><p className="text-sm text-slate-500">এই তথ্য দিয়ে আমরা আপনার সাথে যোগাযোগ করব।</p></div>
                <div><Label htmlFor="full_name" required>পূর্ণ নাম</Label><input id="full_name" autoComplete="name" className={field} value={f.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="আপনার পূর্ণ নাম" /><Err msg={errors.full_name} /></div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><Label htmlFor="email" required>ইমেইল</Label><input id="email" type="email" autoComplete="email" inputMode="email" className={field} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@gmail.com" /><Err msg={errors.email} /></div>
                  <div><Label htmlFor="phone" required>মোবাইল (WhatsApp)</Label><input id="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXXXXXXXX" /><Err msg={errors.phone} /></div>
                </div>
                <div><Label htmlFor="education" required>সর্বশেষ শিক্ষাগত যোগ্যতা</Label>
                  <select id="education" className={field} value={f.education} onChange={(e) => set("education", e.target.value)}><option value="">বেছে নিন</option>{EDUCATION.map((x) => <option key={x}>{x}</option>)}</select><Err msg={errors.education} /></div>
                <fieldset><legend className="mb-2 text-sm font-semibold text-slate-800">পেশা <span className="text-primary">*</span></legend>
                  <div className="flex flex-wrap gap-2">{PROFESSIONS.map(([v, l]) => (
                    <label key={v} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${f.profession === v ? "border-primary bg-rose-50 text-primary" : "border-slate-300"}`}>
                      <input type="radio" name="profession" className="sr-only" checked={f.profession === v} onChange={() => set("profession", v)} />{l}
                    </label>))}</div><Err msg={errors.profession} /></fieldset>
                <fieldset><legend className="mb-2 text-sm font-semibold text-slate-800">আপনি কোথায় থাকেন? <span className="text-primary">*</span></legend>
                  <div className="grid grid-cols-2 gap-2">{([["bangladesh", "বাংলাদেশে"], ["abroad", "দেশের বাইরে"]] as const).map(([v, l]) => (
                    <label key={v} className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold ${f.location === v ? "border-primary bg-rose-50 text-primary" : "border-slate-300"}`}>
                      <input type="radio" name="location" className="sr-only" checked={f.location === v} onChange={() => set("location", v)} />{l}
                    </label>))}</div></fieldset>
                {f.location === "bangladesh" ? (
                  <div><Label htmlFor="district" required>জেলা</Label>
                    <select id="district" className={field} value={f.district} onChange={(e) => set("district", e.target.value)}><option value="">জেলা বেছে নিন</option>{DISTRICTS.map(([en, bn]) => <option key={en} value={en}>{en} — {bn}</option>)}</select><Err msg={errors.district} /></div>
                ) : (
                  <div><Label htmlFor="country" required>দেশ</Label><input id="country" className={field} value={f.country} onChange={(e) => set("country", e.target.value)} placeholder="যেমন: Malaysia, UK, Saudi Arabia" /><Err msg={errors.country} /></div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div><h1 className="font-bangla text-2xl font-bold">কোর্স নির্বাচন</h1><p className="text-sm text-slate-500">কোর্স ও আপনার সুবিধামতো ব্যাচ বেছে নিন।</p></div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-800">কোর্স <span className="text-primary">*</span></legend>
                  <div className="grid gap-2 sm:grid-cols-2">{courses.map((c) => (
                    <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${f.course_id === c.id ? "border-primary bg-rose-50/60 ring-1 ring-primary" : "border-slate-200 hover:border-slate-300"}`}>
                      <input type="radio" name="course" className="mt-1 h-4 w-4 accent-[#DC143C]" checked={f.course_id === c.id} onChange={() => set("course_id", c.id)} />
                      <span className="min-w-0"><span className="block font-bangla font-bold leading-snug text-slate-900">{c.title}</span>
                        <span className="text-xs text-slate-500">{c.mode === "online" ? "Online" : "Classroom"} · {taka(c.fee)}</span></span>
                    </label>))}</div>
                </fieldset>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-800">ব্যাচ {course.batches.length > 1 && <span className="text-primary">*</span>}</legend>
                  {course.batches.length === 0 ? (
                    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">এই কোর্সের পরের ব্যাচের তারিখ এখনো ঠিক হয়নি। ভর্তি নিশ্চিত হলে আমরা আপনাকে ব্যাচের তারিখ জানিয়ে দেব।</p>
                  ) : (
                    <div className="space-y-2">{course.batches.map((b) => (
                      <label key={b.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${f.batch_id === b.id ? "border-primary bg-rose-50/60 ring-1 ring-primary" : "border-slate-200"}`}>
                        <input type="radio" name="batch" className="mt-1 h-4 w-4 accent-[#DC143C]" checked={f.batch_id === b.id} onChange={() => set("batch_id", b.id)} />
                        <span className="min-w-0 flex-1"><span className="block font-semibold text-slate-900">{b.name}</span>
                          <span className="flex flex-wrap gap-x-3 text-sm text-slate-600"><span className="inline-flex items-center gap-1"><CalendarDays size={14} aria-hidden /> শুরু {longDate(b.startsOn) || "শীঘ্রই"}</span>{b.schedule && <span>{b.schedule}</span>}{b.time && <span>{b.time}</span>}</span>
                          {b.deadline && <span className="text-xs font-semibold text-primary">ভর্তির শেষ দিন: {longDate(b.deadline)}</span>}</span>
                      </label>))}</div>
                  )}<Err msg={errors.batch_id} />
                </fieldset>
                {isIelts && (
                  <fieldset><legend className="mb-2 text-sm font-semibold text-slate-800">IELTS মডিউল <span className="text-primary">*</span></legend>
                    <div className="grid gap-2 sm:grid-cols-3">{([["academic", "Academic", "উচ্চশিক্ষার জন্য"], ["general", "General Training", "চাকরি/ইমিগ্রেশন"], ["not_sure", "এখনো জানি না", "কাউন্সেলর সাহায্য করবে"]] as const).map(([v, l, d]) => (
                      <label key={v} className={`cursor-pointer rounded-2xl border p-3 ${f.module === v ? "border-primary bg-rose-50/60 ring-1 ring-primary" : "border-slate-200"}`}>
                        <input type="radio" name="module" className="sr-only" checked={f.module === v} onChange={() => set("module", v)} />
                        <span className="block font-bold text-slate-900">{l}</span><span className="text-xs text-slate-500">{d}</span>
                      </label>))}</div><Err msg={errors.module} /></fieldset>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><Label htmlFor="level">বর্তমান ইংরেজির লেভেল</Label>
                    <select id="level" className={field} value={f.current_level} onChange={(e) => set("current_level", e.target.value)}><option value="">বেছে নিন (ঐচ্ছিক)</option>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select></div>
                  <div><Label htmlFor="ref">কারো মাধ্যমে জেনেছেন?</Label><input id="ref" className={field} value={f.referred_by} onChange={(e) => set("referred_by", e.target.value)} placeholder="নাম বা নাম্বার (ঐচ্ছিক)" /></div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div><h1 className="font-bangla text-2xl font-bold">পেমেন্ট তথ্য</h1><p className="font-bangla text-sm text-slate-500">{settings.payNowText}</p></div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-800">কোন মাধ্যমে পেমেন্ট করবেন? <span className="text-primary">*</span></legend>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">{PAYMENT_METHODS.filter((m) => methods.includes(m.id)).map((m) => (
                    <label key={m.id} className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 bg-white p-3 transition ${f.payment_method === m.id ? "shadow-soft" : "border-slate-200 hover:border-slate-300"}`} style={f.payment_method === m.id ? { borderColor: m.color } : undefined}>
                      <input type="radio" name="method" className="sr-only" checked={f.payment_method === m.id} onChange={() => set("payment_method", m.id)} />
                      <Image src={m.logo} alt={m.name} width={120} height={56} className="h-10 w-auto object-contain sm:h-12" />
                      <span className="text-xs font-bold text-slate-700">{m.nameBn}</span>
                    </label>))}</div><Err msg={errors.payment_method} />
                </fieldset>

                {method && account && (
                  <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: method.color, background: `${method.color}0D` }}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: method.color }}>{method.name} {account.accountType === "personal" ? "Personal" : account.accountType === "agent" ? "Agent" : "Merchant"} নাম্বার</p>
                        <p className="text-2xl font-extrabold tracking-wider text-slate-950">{account.number}</p>
                      </div>
                      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(account.number); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ } }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold text-slate-800 shadow-sm ring-1 ring-slate-200">
                        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? "কপি হয়েছে" : "কপি করুন"}
                      </button>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <p className="rounded-xl bg-white p-3 text-sm"><span className="block text-xs text-slate-500">পাঠানোর পদ্ধতি</span><b>{method.nameBn} অ্যাপ → {ACCOUNT_ACTION[account.accountType]}</b></p>
                      <p className="rounded-xl bg-white p-3 text-sm"><span className="block text-xs text-slate-500">পরিমাণ</span><b>{taka(payNow)}</b></p>
                    </div>
                    {account.note && <p className="mt-3 font-bangla text-sm text-slate-700">{account.note}</p>}
                  </div>
                )}

                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-800">কীভাবে টাকা পাঠিয়েছেন? <span className="text-primary">*</span></legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {([["send_money", "নিজের মোবাইল থেকে পাঠিয়েছি", "Send Money / Cash Out / Payment করে Transaction ID পেয়েছি"], ["agent", "এজেন্ট / দোকান থেকে পাঠিয়েছি", "এজেন্টের নাম্বার থেকে টাকা পাঠানো হয়েছে"]] as const).map(([v, l, d]) => (
                      <label key={v} className={`cursor-pointer rounded-2xl border p-4 ${f.payment_type === v ? "border-primary bg-rose-50/60 ring-1 ring-primary" : "border-slate-200"}`}>
                        <input type="radio" name="ptype" className="sr-only" checked={f.payment_type === v} onChange={() => set("payment_type", v)} />
                        <span className="block font-bangla font-bold text-slate-900">{l}</span><span className="font-bangla text-xs text-slate-500">{d}</span>
                      </label>))}
                  </div><Err msg={errors.payment_type} />
                </fieldset>

                {f.payment_type === "send_money" && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div><Label htmlFor="sender" required>যে নাম্বার থেকে পাঠিয়েছেন</Label><input id="sender" type="tel" inputMode="tel" className={field} value={f.sender_number} onChange={(e) => set("sender_number", e.target.value)} placeholder="01XXXXXXXXX" /><Err msg={errors.sender_number} /></div>
                    <div><Label htmlFor="trx" required>Transaction ID</Label><input id="trx" className={`${field} uppercase`} value={f.transaction_id} onChange={(e) => set("transaction_id", e.target.value.trim())} placeholder="যেমন: 8N7A2B3C4D" /><Err msg={errors.transaction_id} /><p className="mt-1 text-xs text-slate-500">পেমেন্টের পর মেসেজে যে TrxID আসে।</p></div>
                  </div>
                )}
                {f.payment_type === "agent" && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div><Label htmlFor="last4" required>এজেন্ট নাম্বারের শেষ ৪ সংখ্যা</Label><input id="last4" inputMode="numeric" maxLength={4} className={`${field} tracking-[.3em]`} value={f.agent_last4} onChange={(e) => set("agent_last4", e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="XXXX" /><Err msg={errors.agent_last4} /></div>
                    <div><Label htmlFor="trx2">Transaction ID (থাকলে)</Label><input id="trx2" className={`${field} uppercase`} value={f.transaction_id} onChange={(e) => set("transaction_id", e.target.value.trim())} placeholder="ঐচ্ছিক" /></div>
                  </div>
                )}

                <div className="max-w-xs"><Label htmlFor="amount" required>কত টাকা পাঠিয়েছেন</Label>
                  <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">৳</span><input id="amount" inputMode="numeric" className={`${field} pl-9`} value={f.amount_paid} onChange={(e) => set("amount_paid", e.target.value.replace(/\D/g, "").slice(0, 7))} placeholder={payNow ? String(payNow) : "পরিমাণ"} /></div><Err msg={errors.amount_paid} /></div>

                <div>
                  <Label required>পেমেন্টের স্ক্রিনশট</Label>
                  {preview ? (
                    <div className="relative inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="Payment screenshot preview" className="max-h-64 rounded-2xl border border-slate-200" />
                      <button type="button" onClick={() => { setFile(null); setPreview(null); }} aria-label="Remove screenshot" className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1.5 text-white"><X size={14} /></button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-primary">
                      <ImagePlus size={28} className="text-primary" aria-hidden />
                      <span className="font-bangla font-semibold text-slate-800">স্ক্রিনশট আপলোড করতে চাপুন</span>
                      <span className="text-xs text-slate-500">PNG, JPG বা WEBP · সর্বোচ্চ ৫MB</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
                    </label>
                  )}
                  <Err msg={errors.file} />
                </div>

                <label className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#DC143C]" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} />
                  <span className="font-bangla text-slate-700">আমি নিশ্চিত করছি যে উপরের সব তথ্য সঠিক, এবং পেমেন্ট যাচাইয়ের পরেই ভর্তি নিশ্চিত হবে।</span>
                </label><Err msg={errors.agree} />

                {submitError && <p role="alert" className="rounded-xl bg-rose-50 p-3 font-bangla text-sm font-medium text-rose-800">{submitError}</p>}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
              {step > 1 ? (
                <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-slate-300 px-5 font-semibold"><ArrowLeft size={16} aria-hidden /> আগের ধাপ</button>
              ) : <span />}
              {step < 3 ? (
                <button type="button" onClick={next} className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-primary px-6 font-bold text-white hover:bg-rose-700">পরের ধাপ <ArrowRight size={16} aria-hidden /></button>
              ) : (
                <button type="button" onClick={submit} disabled={submitting} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-white hover:bg-rose-700 disabled:opacity-70">
                  {submitting && <Loader2 size={18} className="animate-spin" aria-hidden />} {submitting ? "জমা হচ্ছে…" : "আবেদন জমা দিন"}
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="order-1 lg:order-2">{summary}</div>
      </div>
    </section>
  );
}
