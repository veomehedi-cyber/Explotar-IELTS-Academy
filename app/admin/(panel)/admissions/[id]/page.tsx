import { KeepForm } from "@/components/ui/keep-form";
import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MessageCircle, Phone } from "lucide-react";
import { deleteAdmission, enrollFromAdmission, updateAdmission } from "@/app/admin/admission-actions";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { btn, btnGhost, field, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { ADMISSION_STATUS, PAYMENT_METHODS } from "@/lib/content/admission";

export const dynamic = "force-dynamic";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });

const SAVED: Record<string, string> = {
  "1": "Saved.",
  enrolled: "Marked as enrolled and added to the student's dashboard (My courses).",
  "enrolled-no-account": "Marked as enrolled. The student has no account or no batch was chosen, so nothing was added to a dashboard.",
};

export default async function AdmissionDetail(
  props: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { supabase } = await requireAdmin(`/admin/admissions/${params.id}`);
  const { data: a } = await supabase.from("admissions").select("*").eq("id", params.id).maybeSingle();
  if (!a) notFound();

  const shot = a.screenshot_path
    ? (await supabase.storage.from("payment-proofs").createSignedUrl(a.screenshot_path, 60 * 30)).data?.signedUrl ?? null
    : null;
  const m = PAYMENT_METHODS.find((x) => x.id === a.payment_method);
  const [label, cls] = ADMISSION_STATUS[a.status] ?? [a.status, ""];
  const rows: [string, React.ReactNode][] = [
    ["Name", a.full_name],
    ["Phone / WhatsApp", a.phone],
    ["Email", a.email],
    ["Education", a.education],
    ["Profession", a.profession],
    ["Location", a.location === "abroad" ? `Abroad · ${a.country ?? ""}` : `Bangladesh · ${a.district ?? ""}`],
    ["Course", a.course_title],
    ["Batch", a.batch_name ?? "Not chosen"],
    ["IELTS module", a.module === "academic" ? "Academic" : a.module === "general" ? "General Training" : a.module === "not_sure" ? "Not sure" : "—"],
    ["Current level", a.current_level],
    ["Referred by", a.referred_by],
    ["Has an account", a.user_id ? "Yes (signed in when applying)" : "No"],
  ];
  const pay: [string, React.ReactNode][] = [
    ["Method", m ? <span className="inline-flex items-center gap-2"><Image src={m.logo} alt="" width={52} height={24} className="h-6 w-auto" /> {m.name}</span> : a.payment_method],
    ["How sent", a.payment_type === "agent" ? "From an agent / shop" : "From own mobile"],
    ...(a.payment_type === "send_money" ? [["Sender number", a.sender_number] as [string, React.ReactNode]] : []),
    ...(a.payment_type === "agent" ? [["Agent number (last 4)", <b key="a" className="font-mono text-lg">…{a.agent_last4}</b>] as [string, React.ReactNode]] : []),
    ["Transaction ID", a.transaction_id ? <b key="t" className="font-mono text-lg">{a.transaction_id}</b> : "—"],
    ["Amount sent", a.amount_paid != null ? `৳${Number(a.amount_paid).toLocaleString("en-IN")}` : "—"],
    ["Amount due", a.fee_due != null ? `৳${Number(a.fee_due).toLocaleString("en-IN")}` : "—"],
  ];
  const wa = `https://wa.me/88${a.phone}?text=${encodeURIComponent(`Assalamu Alaikum ${a.full_name}, this is Explotar IELTS Academy about your admission ${a.application_no}.`)}`;

  return (
    <div className="space-y-6">
      <Link href="/admin/admissions" className="inline-flex min-h-tap items-center gap-1 text-sm font-semibold text-slate-600 hover:text-primary"><ArrowLeft size={16} aria-hidden /> All admissions</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold">{a.application_no}</h1>
          <p className="text-sm text-slate-500">Applied {fmt(a.created_at)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ring-1 ${cls}`}>{label}</span>
      </div>
      {searchParams.saved && <Notice>{SAVED[searchParams.saved] ?? "Saved."}</Notice>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-bold">Student</h2>
            <dl className="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-2 text-sm">
              {rows.map(([k, v]) => <Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium text-slate-900">{v || "—"}</dd></Fragment>)}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:+88${a.phone}`} className={btnGhost}><Phone size={15} aria-hidden /> Call</a>
              <a href={wa} target="_blank" rel="noreferrer" className={btnGhost}><MessageCircle size={15} aria-hidden /> WhatsApp</a>
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-bold">Payment</h2>
            <dl className="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-2 text-sm">
              {pay.map(([k, v]) => <Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="text-slate-900">{v || "—"}</dd></Fragment>)}
            </dl>
            <p className="mt-3 text-xs text-slate-500">Check this Transaction ID / agent number in your {m?.name ?? "mobile banking"} statement before verifying.</p>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-bold">Payment screenshot</h2>
              {shot && <a href={shot} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">Open full size <ExternalLink size={14} aria-hidden /></a>}
            </div>
            {shot ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot} alt={`Payment screenshot for ${a.application_no}`} className="max-h-[520px] w-auto rounded-xl border border-slate-200" />
            ) : <p className="text-sm text-slate-500">No screenshot.</p>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-bold">Review</h2>
            <KeepForm action={updateAdmission} className="space-y-3">
              <input type="hidden" name="id" value={a.id} />
              <label className="block text-sm font-semibold">Status
                <select name="status" defaultValue={a.status} className={`${field} mt-1.5 font-normal`}>
                  {Object.entries(ADMISSION_STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">Note (only admins see this)
                <textarea name="admin_note" defaultValue={a.admin_note ?? ""} rows={3} className={`${field} mt-1.5 font-normal`} />
              </label>
              <button className={btn}>Save</button>
            </KeepForm>
            {a.status !== "enrolled" && (
              <form action={enrollFromAdmission} className="mt-4 border-t border-slate-100 pt-4">
                <input type="hidden" name="id" value={a.id} />
                <button className={`${btn} bg-emerald-600 hover:bg-emerald-700`}>Verify & enroll</button>
                <p className="mt-2 text-xs text-slate-500">
                  Marks it enrolled. If the student applied while signed in and chose a batch, the course is also added to their dashboard.
                </p>
              </form>
            )}
          </section>

          <div className="flex justify-end"><ConfirmDelete action={deleteAdmission} hidden={{ id: a.id }} what="this application and its screenshot" label="Delete application" /></div>
        </div>
      </div>
    </div>
  );
}
