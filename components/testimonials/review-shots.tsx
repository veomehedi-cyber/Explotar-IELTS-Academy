import Image from "next/image";
import type { Testimonial } from "@/lib/content/testimonials";
import { BLUR_PLACEHOLDER } from "@/lib/image";

/** Screenshot reviews and result posts. Tapping a card opens the full-size image. */
export function ReviewShots({ items }: { items: Testimonial[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {items.map((t) => (
        <li key={t.id}>
          <a href={t.mediaUrl} target="_blank" rel="noreferrer" className="group block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-soft">
            <div className="relative aspect-[4/5] bg-slate-100">
              <Image
                src={t.mediaUrl}
                alt={t.caption ?? (t.name ? `Review from ${t.name}` : "Student review")}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                placeholder="blur"
                blurDataURL={BLUR_PLACEHOLDER}
                className="object-contain transition duration-300 group-hover:scale-[1.02]"
              />
            </div>
            {(t.name || t.caption) && (
              <div className="p-3">
                {t.name && <p className="text-sm font-semibold text-slate-900">{t.name}</p>}
                {t.caption && <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-slate-600">{t.caption}</p>}
              </div>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
