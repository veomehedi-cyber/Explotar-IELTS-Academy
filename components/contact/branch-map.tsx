import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import type { Branch } from "@/lib/site";

/** Our single campus: address card beside an embedded Google map. */
export function BranchMap({ branch }: { branch: Branch }) {
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(branch.mapQuery)}&output=embed`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapQuery)}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col rounded-2xl border border-primary/30 bg-rose-50/60 p-6 shadow-soft">
        <span className="self-start rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-primary">{branch.label}</span>
        <h3 className="mt-4 text-xl font-bold text-slate-900">Explotar IELTS Academy</h3>
        <p className="mt-1 text-sm text-slate-600">Online &amp; offline classes, one campus.</p>
        <ul className="mt-5 space-y-3 text-sm text-slate-700">
          <li className="flex gap-2.5">
            <MapPin size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden />
            <address className="not-italic">{branch.address}</address>
          </li>
          <li className="flex gap-2.5">
            <Phone size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden />
            <a href={`tel:${branch.phone.replace(/[^\d+]/g, "")}`} className="hover:text-primary">{branch.phone}</a>
          </li>
          <li className="flex gap-2.5">
            <Clock size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden />
            <span>{branch.hours}</span>
          </li>
        </ul>
        <a
          href={directions}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex min-h-tap items-center justify-center gap-2 self-start rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary/90"
        >
          <Navigation size={16} aria-hidden /> Get directions
        </a>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-soft">
        <iframe
          title="Map of Explotar IELTS Academy, Sreemangal"
          src={embed}
          width="100%"
          height="420"
          className="block h-[320px] w-full sm:h-[420px]"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
