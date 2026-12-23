import { KeepForm } from "@/components/ui/keep-form";
import { grantMockAccess, revokeMockAccess } from "@/app/admin/mock-access-actions";
import { btn, field, Notice } from "./ui";

type Granted = { user_id: string; full_name: string | null; email: string | null };

export function MockAccessPanel({ testId, visibility, allApproved, granted, approvedEmails, message }: {
  testId: string;
  visibility: string;
  allApproved: boolean;
  granted: Granted[];
  approvedEmails: string[];
  message?: string | null;
}) {
  return (
    <section id="access" className="mt-10 scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold">Access</h2>
      {visibility === "public" ? (
        <p className="mt-1 text-sm text-slate-600">This test is <b>Public</b>: everyone can take it. Set &ldquo;Who can take it&rdquo; to Private above to limit it to chosen students.</p>
      ) : (
        <p className="mt-1 text-sm text-slate-600">
          This test is <b>Private</b>. {allApproved ? "All approved students can take it, plus anyone listed below." : "Only the students listed below can take it."}
        </p>
      )}
      {message && <div className="mt-4"><Notice>{message}</Notice></div>}

      <KeepForm action={grantMockAccess} className="mt-4 space-y-2">
        <input type="hidden" name="test_id" value={testId} />
        <label className="block text-sm font-semibold">Give access by student email (one or more)
          <textarea name="emails" rows={2} placeholder="student1@gmail.com, student2@gmail.com" className={`${field} mt-1.5 font-normal`}/>
        </label>
        {approvedEmails.length > 0 && (
          <p className="text-xs text-slate-500">Approved students: {approvedEmails.slice(0, 12).join(", ")}{approvedEmails.length > 12 ? "…" : ""}</p>
        )}
        <button className={btn}>Give access</button>
      </KeepForm>

      <h3 className="mt-6 text-sm font-bold text-slate-900">Students with access ({granted.length})</h3>
      {granted.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Nobody yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
          {granted.map((g) => (
            <li key={g.user_id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span><b className="text-slate-900">{g.full_name || "No name"}</b> <span className="text-slate-500">{g.email}</span></span>
              <form action={revokeMockAccess}>
                <input type="hidden" name="test_id" value={testId} />
                <input type="hidden" name="user_id" value={g.user_id} />
                <button className="min-h-tap rounded-full px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
