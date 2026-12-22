"use client";

import { T } from "./portal-text";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square, Volume2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "speaking";

/** Reads a question aloud with the browser's English voice. */
export function SayButton({ text }: { text: string }) {
  return (
    <button type="button" aria-label="Listen to the question" title="Listen to the question"
      onClick={() => {
        const s = window.speechSynthesis; if (!s) return;
        const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = 0.95;
        const v = s.getVoices().find((x) => x.lang.startsWith("en-GB")) ?? s.getVoices().find((x) => x.lang.startsWith("en"));
        if (v) u.voice = v; s.cancel(); s.speak(u);
      }}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-700 transition hover:bg-pink-100 dark:bg-pink-950/40 dark:text-pink-300">
      <Volume2 size={16} aria-hidden />
    </button>
  );
}

/**
 * Records the student's spoken answer, uploads it to the private "speaking" bucket
 * (folder = the student's user id) and reports the stored path. Teachers listen to it when marking.
 */
export function SpeakingRecorder({ attemptId, id, value, onChange, maxSeconds = 120 }: {
  attemptId: string; id: string; value?: string; onChange: (path: string) => void; maxSeconds?: number;
}) {
  const [state, setState] = useState<"idle" | "recording" | "saving" | "error">("idle");
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);

  const stop = () => { if (rec.current && rec.current.state !== "inactive") rec.current.stop(); };
  const start = async () => {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      r.onstop = async () => {
        if (timer.current) clearInterval(timer.current);
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: r.mimeType || "audio/webm" });
        setUrl(URL.createObjectURL(blob));
        setState("saving");
        try {
          const supabase = createClient();
          const { data: u } = await supabase.auth.getUser();
          if (!u.user) throw new Error("Please sign in again.");
          const ext = blob.type.includes("mp4") ? "m4a" : "webm";
          const path = `${u.user.id}/${attemptId}/${id}-${Date.now()}.${ext}`;
          const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
          if (error) throw new Error(error.message);
          onChange(path);
          setState("idle");
        } catch (e) { setErr(e instanceof Error ? e.message : "Could not save the recording."); setState("error"); }
      };
      rec.current = r;
      r.start();
      setSecs(0); setState("recording");
      timer.current = setInterval(() => setSecs((s) => { if (s + 1 >= maxSeconds) stop(); return s + 1; }), 1000);
    } catch {
      setErr("Microphone not available. Allow the microphone for this site and try again."); setState("error");
    }
  };
  // A saved answer from an earlier visit: fetch a short-lived link to play it.
  const loadSaved = async () => {
    if (!value) return;
    const { data } = await createClient().storage.from(BUCKET).createSignedUrl(value, 600);
    if (data?.signedUrl) setUrl(data.signedUrl);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {state === "recording" ? (
        <button type="button" onClick={stop} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-rose-600 px-4 text-sm font-semibold text-white">
          <Square size={14} aria-hidden /> <T>Stop</T> · {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
        </button>
      ) : (
        <button type="button" onClick={start} disabled={state === "saving"}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-pink-600 px-4 text-sm font-semibold text-white hover:bg-pink-700 disabled:opacity-60">
          {state === "saving" ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Mic size={14} aria-hidden />}
          {state === "saving" ? <T>{"Saving…"}</T> : value ? <T>{"Record again"}</T> : <T>{"Record answer"}</T>}
        </button>
      )}
      {state === "recording" && <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600"><span className="h-2 w-2 animate-pulse rounded-full bg-rose-600" aria-hidden /> <T>Recording</T></span>}
      {url ? <audio src={url} controls className="h-9 max-w-full" /> : value ? (
        <button type="button" onClick={loadSaved} className="text-sm font-semibold text-pink-700 underline"><T>✓ Recorded — play</T></button>
      ) : null}
      {err && <span role="alert" className="text-sm text-rose-700">{err}</span>}
    </div>
  );
}
