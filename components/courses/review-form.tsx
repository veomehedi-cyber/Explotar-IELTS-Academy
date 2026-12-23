"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Star } from "lucide-react";
import { submitReview, type ReviewResult } from "@/app/actions/reviews";
import { Honeypot } from "@/components/forms/honeypot";

const field =
  "mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-rose-100";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
      {pending && <Loader2 size={18} className="animate-spin" aria-hidden />} Submit review
    </button>
  );
}

/** "Write a review" form under the course reviews. */
export function ReviewForm({ courseId, courseTitle }: { courseId: string; courseTitle: string }) {
  const [state, action] = useActionState<ReviewResult, FormData>(submitReview, {});
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [open, setOpen] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);

  if (state.ok) {
    return (
      <p role="status" className="rounded-2xl bg-emerald-50 p-5 font-semibold text-emerald-800">
        ধন্যবাদ! Thank you for your review. It will appear here after our team checks it.
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-primary px-6 font-semibold text-primary hover:bg-rose-50">
        <Star size={18} aria-hidden /> Write a review
      </button>
    );
  }
  return (
    <KeepForm action={action} className="relative space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <Honeypot />
      <input type="hidden" name="startedAt" value={startedAt} />
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="rating" value={rating || ""} />
      <h3 className="text-lg font-bold">Review “{courseTitle}”</h3>
      <div>
        <p className="text-sm font-semibold">Your rating</p>
        <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} className="p-1">
              <Star size={30} className={(hover || rating) >= n ? "fill-amber-400 text-amber-400" : "text-slate-300"} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <label className="block text-sm font-semibold">
        Your name
        <input name="name" required maxLength={80} autoComplete="name" className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Your review
        <textarea name="body" required minLength={10} maxLength={1500} rows={4} className={field} placeholder="What did you like about this course?" />
      </label>
      {state.error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{state.error}</p>}
      <Submit />
    </KeepForm>
  );
}
