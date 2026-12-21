import Link from "next/link";
import { ArrowRight, BookA, BookOpen, ClipboardCheck, FileText, Keyboard, Library, Mic, Settings2, Target } from "lucide-react";
import { CopyButton } from "@/components/mock-portal/copy-button";
import { ExamCountdown } from "@/components/mock-portal/exam-countdown";
import { requirePortal } from "@/lib/auth/session";
import { AdminButton, AdminRow } from "@/components/mock-portal/admin-tools";
import { isEditMode } from "@/lib/portal/edit-mode";
import { accessLabel } from "@/lib/portal/access";
import { getPortalSettings } from "@/lib/portal/settings-load";
import { VOCAB_COLUMNS, wordsForDay, type VocabCard } from "@/lib/portal/vocab";

export const metadata = { title: "Dashboard" };

const SKILLS = [
  { key: "Listening", color: "from-sky-500 to-blue-600" },
  { key: "Reading", color: "from-emerald-500 to-green-600" },
  { key: "Writing", color: "from-orange-400 to-orange-600" },
  { key: "Speaking", color: "from-pink-500 to-rose-600" },
  { key: "Overall", color: "from-indigo-600 to-violet-700" },
];

const TOOLS = [
  { href: "/mock-test/grammar", label: "Grammar", Icon: BookA },
  { href: "/mock-test/resources", label: "Institute Material", Icon: Library },
  { href: "/mock-test/typing", label: "Typing Master", Icon: Keyboard },
  { href: "/mock-test/vocabulary", label: "Vocab Bank", Icon: BookOpen },
  { href: "/mock-test/tongue-twisters", label: "Tongue Twisters", Icon: Mic },
  { href: "/mock-test/study-guide", label: "Study Guide", Icon: FileText },
];

const card = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6";

export default async function PortalDashboard() {
  const { user, profile, supabase } = await requirePortal("/mock-test");
  const name = profile?.full_name?.split(" ")[0] || user.email?.split("@")[0] || "Student";
  const settings = await getPortalSettings();
  const on = (href: string) => settings.sections[href.split("/")[2]] !== false;
  const { data: last5 } = await supabase.from("portal_attempts").select("listening_band, reading_band, writing_band, speaking_band, overall_band")
    .eq("profile_id", user.id).eq("kind", "mock").eq("status", "submitted").order("submitted_at", { ascending: false }).limit(5);
  const avg = (k: "listening_band" | "reading_band" | "writing_band" | "speaking_band" | "overall_band") => {
    const v = (last5 ?? []).map((r) => r[k]).filter((x): x is number => x != null).map(Number);
    return v.length ? (Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 2) / 2).toFixed(1) : "—";
  };
  const { data: vocabAll } = on("/mock-test/vocabulary")
    ? await supabase.from("vocab_words").select(VOCAB_COLUMNS).eq("status", "published").order("sort_order").order("word").returns<VocabCard[]>()
    : { data: [] as VocabCard[] };
  const wotd = wordsForDay(vocabAll ?? [])[0];
  const bandKey = { Listening: "listening_band", Reading: "reading_band", Writing: "writing_band", Speaking: "speaking_band", Overall: "overall_band" } as const;
  const { data: plan } = profile?.plan_id
    ? await supabase.from("plans").select("name, plan_type").eq("id", profile.plan_id).maybeSingle()
    : { data: null };

  return (
    <div className="space-y-5">
      {isEditMode(profile?.role) && (
        <AdminRow>
          <AdminButton href="/admin/mock-test/settings">Welcome text, notice & sections</AdminButton>
          <AdminButton href="/admin/vocab_words/new" tone="white">+ Add vocabulary word</AdminButton>
          <AdminButton href="/admin/students" tone="white">Students & access</AdminButton>
        </AdminRow>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{settings.welcome || "Welcome back"}</p>
          <h1 className="text-3xl font-bold">Hi, {name} 👋</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {profile?.student_code && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white pl-3 font-mono font-semibold shadow-sm dark:bg-slate-900">
              {profile.student_code} <CopyButton value={profile.student_code} label="student ID" />
            </span>
          )}
          {profile?.role === "student" && (
            <span className={`rounded-full px-3 py-1.5 font-semibold ${plan?.plan_type === "demo" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
              {plan ? `${plan.name} · ` : ""}{accessLabel(profile.status, profile.access_expires_at)}
            </span>
          )}
        </div>
      </div>

      {/* Last 5 mock tests */}
      <section className={card} aria-labelledby="last5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="last5" className="text-lg font-bold">Last 5 mock tests</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Average of {(last5 ?? []).length} mock test{(last5 ?? []).length === 1 ? "" : "s"}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {SKILLS.map((s) => (
            <div key={s.key} className={`rounded-2xl bg-gradient-to-br ${s.color} p-4 text-white`}>
              <p className="text-sm font-semibold text-white/85">{s.key}</p>
              <p className="mt-1 text-3xl font-bold">{avg(bandKey[s.key as keyof typeof bandKey])}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Target + countdown */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-950 to-violet-800 p-5 text-white shadow-sm sm:p-6" aria-labelledby="target">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="target" className="flex items-center gap-2 text-lg font-bold"><Target size={20} aria-hidden /> Your target</h2>
              <p className="mt-2 text-5xl font-bold">{profile?.target_band ?? "—"}</p>
              <p className="text-sm text-white/70">{profile?.exam_type === "general" ? "IELTS General Training" : "IELTS Academic"}</p>
            </div>
            <Link href="/dashboard/profile" className="inline-flex min-h-tap items-center gap-1.5 rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/20">
              <Settings2 size={16} aria-hidden /> Change
            </Link>
          </div>
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-white/80">Exam countdown</p>
            {profile?.exam_date ? <ExamCountdown date={profile.exam_date} /> : (
              <p className="rounded-xl bg-white/10 p-4 text-sm">Add your exam date in <Link href="/dashboard/profile" className="font-semibold underline">your profile</Link> to start the countdown.</p>
            )}
          </div>
        </section>

        {/* Study tools */}
        <section className={card} aria-labelledby="tools">
          <h2 id="tools" className="text-lg font-bold">Study tools</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {TOOLS.filter((t) => on(t.href)).map(({ href, label, Icon }) => (
              <Link key={href} href={href} className="flex flex-col items-center gap-2 rounded-2xl bg-slate-50 p-4 text-center text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700">
                <Icon size={24} className="text-indigo-700 dark:text-indigo-300" aria-hidden /> {label}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {wotd && (
        <section className={card} aria-labelledby="wotd">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="wotd" className="text-lg font-bold">Word of the day</h2>
            <Link href="/mock-test/vocabulary" className="text-sm font-semibold text-primary">Today&apos;s 10 words →</Link>
          </div>
          <div className="mt-3 rounded-2xl border-t-4 border-primary bg-rose-50/50 p-5 dark:bg-slate-800">
            <p className="flex flex-wrap items-baseline gap-x-3"><span className="text-3xl font-bold">{wotd.word}</span><span className="font-mono text-slate-500">{wotd.ipa}</span>
              {wotd.topic && <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-900">{wotd.topic}</span>}</p>
            {wotd.meaning && <p className="mt-2 text-slate-700 dark:text-slate-300">{wotd.meaning}</p>}
            <p className="mt-1 font-bangla text-lg font-semibold text-primary">{wotd.bangla}</p>
            {wotd.example && <p className="mt-2 italic text-slate-600 dark:text-slate-400">“{wotd.example}”</p>}
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {on("/mock-test/practice") && <Link href="/mock-test/practice" className={`${card} group flex items-center gap-4`}>
          <BookOpen size={30} className="text-emerald-600" aria-hidden />
          <span className="flex-1"><span className="block text-lg font-bold">Practice</span><span className="text-sm text-slate-500 dark:text-slate-400">Listening, Reading, Writing &amp; Speaking sets</span></span>
          <ArrowRight className="transition group-hover:translate-x-1" aria-hidden />
        </Link>}
        {on("/mock-test/mock-tests") && <Link href="/mock-test/mock-tests" className={`${card} group flex items-center gap-4`}>
          <ClipboardCheck size={30} className="text-rose-600" aria-hidden />
          <span className="flex-1"><span className="block text-lg font-bold">Mock Tests</span><span className="text-sm text-slate-500 dark:text-slate-400">Full and sectional IELTS mock tests</span></span>
          <ArrowRight className="transition group-hover:translate-x-1" aria-hidden />
        </Link>}
      </div>
    </div>
  );
}
