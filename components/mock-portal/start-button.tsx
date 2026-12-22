"use client";
import { T } from "./portal-text";

import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { startAttempt } from "@/app/mock-test/attempt-actions";

function Btn({ label, tone }: { label: string; tone: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition disabled:opacity-60 ${tone}`}>
      {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}<T>{label}</T> {!pending && <ArrowRight size={15} aria-hidden />}
    </button>
  );
}

export function StartButton({ kind, id, label, tone = "bg-indigo-950 hover:bg-indigo-900" }: { kind: "mock" | "practice"; id: string; label: string; tone?: string }) {
  return (
    <form action={startAttempt}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <Btn label={label} tone={tone} />
    </form>
  );
}
