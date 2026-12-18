import type { CourseFee } from "@/lib/content/courses";
import { bnDigits } from "@/lib/video";
import { OfferCountdown } from "./offer-countdown";

export const feeEn = (n: number) => `৳${n.toLocaleString("en-US")}`;
export const feeBn = (n: number) => `${bnDigits(n.toLocaleString("en-US"))} টাকা`;
const main = (n: number, lang: CourseFee["lang"]) => (lang === "bn" ? feeBn(n) : feeEn(n));

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Big fee block for the course page: discounted price, crossed-out actual fee, savings and offer countdown. */
export function CourseFeeBlock({ fee, dark = false, countdown = true }: { fee: CourseFee; dark?: boolean; countdown?: boolean }) {
  const shown = fee.discounted ?? fee.actual;
  const muted = dark ? "text-slate-300" : "text-slate-500";
  if (shown == null) {
    return <p className={`text-lg font-semibold ${dark ? "text-rose-200" : "text-slate-700"}`}>Course fee: call or WhatsApp us for details</p>;
  }
  const save = fee.discounted != null && fee.actual != null ? fee.actual - fee.discounted : 0;
  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className={`text-3xl font-bold sm:text-4xl ${fee.lang === "bn" ? "font-bangla" : ""}`}>{main(shown, fee.lang)}</p>
        {fee.discounted != null && fee.actual != null && (
          <p className={`pb-1 text-lg line-through decoration-2 ${muted} ${fee.lang === "bn" ? "font-bangla" : ""}`}>{main(fee.actual, fee.lang)}</p>
        )}
        {save > 0 && (
          <span className="mb-1.5 rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-white">
            Save {fee.lang === "bn" ? feeBn(save) : feeEn(save)} ({Math.round((save / fee.actual!) * 100)}%)
          </span>
        )}
      </div>
      {fee.lang === "both" && (
        <p className={`mt-1 font-bangla text-sm ${muted}`}>
          কোর্স ফি: {feeBn(shown)}
          {fee.discounted != null && fee.actual != null && <span className="ml-2 line-through">{feeBn(fee.actual)}</span>}
        </p>
      )}
      {fee.until && (
        <div className={`mt-3 text-sm ${dark ? "text-rose-200" : "text-primary"}`}>
          <p className="font-semibold">Discount valid until {longDate(fee.until)}</p>
          {countdown && <OfferCountdown date={fee.until} dark={dark} />}
        </div>
      )}
    </div>
  );
}

/** One-line fee for cards and the mobile bar. */
export function FeeInline({ fee, className = "" }: { fee: CourseFee; className?: string }) {
  const shown = fee.discounted ?? fee.actual;
  if (shown == null) return <span className={className}>Contact us</span>;
  return (
    <span className={className}>
      {main(shown, fee.lang)}
      {fee.discounted != null && fee.actual != null && (
        <span className="ml-2 text-[0.7em] font-medium text-slate-400 line-through">{main(fee.actual, fee.lang)}</span>
      )}
    </span>
  );
}
