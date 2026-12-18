"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { evaluate, type AssessmentCourse, type Answers, type Question, type Skill } from "@/lib/assessment";
import { site } from "@/lib/site";

const skillLabel: Record<Skill, string> = {
  grammar: "Grammar",
  speaking: "Speaking",
  writing: "Writing",
};

export function AssessmentQuiz({ courses: assessmentCourses, questions }: { courses: AssessmentCourse[]; questions: Question[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const headingRef = useRef<HTMLHeadingElement>(null);

  const total = questions.length;
  const finished = step >= total;
  const question = finished ? undefined : questions[step];

  // Move focus to the new heading so screen-reader and keyboard users land on the new step.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const result = useMemo(
    () => (finished ? evaluate(questions, assessmentCourses, answers) : null),
    [finished, answers, questions, assessmentCourses]
  );

  function choose(optionId: string) {
    if (!question) return;
    setAnswers((a) => ({ ...a, [question.id]: optionId }));
  }

  function restart() {
    setAnswers({});
    setStep(0);
  }

  if (result) {
    const whatsapp = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
      `Hello, I took the free assessment and was recommended "${result.top.title}". I would like to know more.`
    )}`;
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[.18em] text-rose-300">Your recommended course</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-3 font-bangla text-3xl font-bold outline-none sm:text-4xl">
            {result.top.title}
          </h2>
          <p className="mt-4 leading-8 text-slate-300">{result.top.blurb}</p>
          <p className="mt-3 text-sm text-slate-400">Best for: {result.top.bestFor}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={result.top.href} className="rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700">
              View course
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/30 px-7 py-3 font-semibold hover:bg-white/10"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Your profile</h3>
            <p className="mt-3 text-sm text-slate-600">Self-reported level</p>
            <p className="text-lg font-bold text-primary">{result.levelLabel}</p>
            <p className="mt-4 text-sm text-slate-600">Areas to focus on</p>
            {result.focus.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {result.focus.map((s) => (
                  <li key={s} className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-primary">
                    {skillLabel[s]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 font-semibold text-slate-900">No major weak area reported</p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Why this course</h3>
            {result.reasons.length > 0 ? (
              <ul className="mt-3 space-y-2.5">
                {result.reasons.map((r) => (
                  <li key={r} className="flex gap-2.5 text-sm leading-6 text-slate-700">
                    <Check size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                    {r}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                It is the closest overall match to the answers you gave.
              </p>
            )}
          </section>
        </div>

        {result.alternatives.length > 0 && (
          <section className="mt-6">
            <h3 className="mb-3 font-bold">Other courses worth considering</h3>
            <ul className="grid gap-4 sm:grid-cols-2">
              {result.alternatives.map((c) => (
                <li key={c.id}>
                  <Link
                    href={c.href}
                    className="block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"
                  >
                    <p className="font-bold text-slate-900">{c.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{c.blurb}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          This quiz is a quick guide based on your own answers. It is not an English level test. Our team can confirm the
          best batch for you after a short conversation.
        </p>
        <button type="button" onClick={restart} className="mt-5 text-sm font-semibold text-primary underline">
          Retake the assessment
        </button>
      </div>
    );
  }

  if (!question) return null;
  const selected = answers[question.id];
  const isLast = step === total - 1;
  const percent = Math.round((step / total) * 100);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span>
            Question {step + 1} of {total}
          </span>
          <span className="text-slate-500">{question.topic}</span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={step}
          aria-label="Assessment progress"
        >
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <fieldset className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
        <legend className="sr-only">{question.prompt}</legend>
        <h2 ref={headingRef} tabIndex={-1} className="font-bangla text-2xl font-bold text-slate-950 outline-none sm:text-3xl">
          {question.prompt}
        </h2>
        <div className="mt-6 space-y-3">
          {question.options.map((o) => {
            const active = selected === o.id;
            return (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 px-5 py-4 transition ${
                  active ? "border-primary bg-rose-50" : "border-slate-200 hover:border-primary/50"
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={o.id}
                  checked={active}
                  onChange={() => choose(o.id)}
                  className="h-5 w-5 shrink-0 accent-[#DC143C]"
                />
                <span className="font-medium text-slate-800">{o.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:border-primary hover:text-primary disabled:opacity-40"
        >
          <ArrowLeft size={18} /> Back
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => s + 1)}
          disabled={!selected}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-white shadow-sm hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLast ? "See my result" : "Next"} <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
