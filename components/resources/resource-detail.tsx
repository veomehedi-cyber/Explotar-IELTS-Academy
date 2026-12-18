import Link from "next/link";
import { Download, FileText } from "lucide-react";
import type { Resource, ResourceCategory } from "@/lib/content/resources";
import { videoSource } from "@/lib/video";
import { VideoEmbed } from "@/components/ui/video-embed";

export function ResourceDetail({
  category,
  item,
  prev,
  next,
}: {
  category: ResourceCategory;
  item: Resource;
  prev: Resource | null;
  next: Resource | null;
}) {
  return (
    <article className="container-page max-w-4xl py-8 sm:py-16">
      <Link href={`/${category}`} className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">
        ← All {category} resources
      </Link>
      <div className="mt-6 flex gap-2">
        {item.filter && <span className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-700">{item.filter}</span>}
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{item.difficulty}</span>
      </div>
      <h1 className="mt-4 text-3xl font-bold">{item.title}</h1>
      <p className="mt-4 text-lg text-slate-600">{item.description}</p>
      {videoSource(item.youtubeUrl) && (
        <div className="mt-8">
          <VideoEmbed source={videoSource(item.youtubeUrl)!} title={item.title} />
        </div>
      )}
      {item.content.length > 0 && (
        <section className="mt-8 rounded-2xl bg-slate-50 p-6">
          <h2 className="text-xl font-bold">Practice guide</h2>
          {item.content.map((p, n) => (
            <p key={n} className="mt-4 leading-7">
              {n + 1}. {p}
            </p>
          ))}
        </section>
      )}
      {item.pdfUrl && (
        <section className="mt-8 rounded-2xl border border-slate-200 p-5">
          <h2 className="flex items-center gap-2 text-xl font-bold"><FileText size={22} className="text-primary" aria-hidden /> PDF material</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={item.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-white hover:bg-rose-700">
              Read PDF
            </a>
            <a href={item.pdfUrl} download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-slate-300 px-6 font-semibold text-slate-700 hover:border-primary hover:text-primary">
              <Download size={18} aria-hidden /> Download
            </a>
          </div>
          <object data={`${item.pdfUrl}#view=FitH`} type="application/pdf" className="mt-5 hidden h-[640px] w-full rounded-xl border sm:block" aria-label={`${item.title} (PDF)`}>
            <p className="p-4 text-sm text-slate-600">Your browser cannot show the PDF here. Use “Read PDF”.</p>
          </object>
        </section>
      )}
      <nav className="mt-10 grid gap-2 border-t pt-6 sm:flex sm:justify-between">
        {prev ? (
          <Link href={`/${category}/${prev.slug}`} className="flex min-h-tap items-center text-sm text-primary">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${category}/${next.slug}`} className="flex min-h-tap items-center justify-end text-right text-sm text-primary">
            {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
