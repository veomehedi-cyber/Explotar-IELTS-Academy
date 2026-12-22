"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { field as fieldClass } from "./ui";

const BUCKET = "media";
const MAX_MB = 50;

/** Uploads a file to the public "media" bucket and returns its public URL. */
export async function uploadToMedia(file: File, folder: string): Promise<string> {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`The file is larger than ${MAX_MB} MB.`);
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) {
    if (/row-level security|unauthorized|403/i.test(error.message)) throw new Error("Upload refused: only admins can upload files.");
    if (/mime|type/i.test(error.message)) throw new Error("This file type is not allowed. Use JPG, PNG, WebP, GIF, PDF, MP4 or MP3.");
    throw new Error(error.message);
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Form field: upload an image or PDF, or paste a link. Submits the URL under `name`. */
export function MediaUpload({ name, kind, defaultValue, folder, invalid }: { name: string; kind: "image" | "pdf" | "media"; defaultValue: string; folder: string; invalid?: boolean }) {
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setUrl(await uploadToMedia(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={url} />
      {url && (
        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2">
          {kind !== "pdf" && /\.(mp4|webm|mov)(\?|$)/i.test(url) ? (
            <video src={url} preload="metadata" muted className="h-24 w-24 rounded-md bg-black object-cover" />
          ) : kind !== "pdf" && !/facebook\.com/i.test(url) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-24 w-24 rounded-md object-cover" />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-primary"><FileText size={22} aria-hidden /></span>
          )}
          <a href={url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 break-all text-xs text-slate-600 hover:text-primary">{url}</a>
          <button type="button" onClick={() => setUrl("")} aria-label="Remove file" className="rounded-full p-1 text-slate-500 hover:bg-white hover:text-rose-700">
            <X size={16} />
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Upload size={16} aria-hidden />}
          {busy ? "Uploading…" : `${url ? "Replace" : "Upload"} ${kind === "image" ? "image" : kind === "pdf" ? "PDF" : "video or image"}`}
          <input
            ref={input}
            type="file"
            className="sr-only"
            accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif,image/avif" : kind === "pdf" ? "application/pdf" : "video/mp4,video/webm,video/quicktime,image/jpeg,image/png,image/webp"}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        <span className="text-xs text-slate-500">or paste a link:</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value.trim())}
          placeholder="https://…"
          aria-label={`${kind} link`}
          aria-invalid={invalid}
          className={`${fieldClass} max-w-sm flex-1`}
        />
      </div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}
