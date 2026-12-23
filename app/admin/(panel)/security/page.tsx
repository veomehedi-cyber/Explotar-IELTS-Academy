import { TwoStepSetup } from "@/components/admin/two-step-setup";
import { ChangePassword } from "@/components/admin/change-password";
import { requireAdmin } from "@/lib/auth/session";

export default async function SecurityPage() {
  const { user } = await requireAdmin("/admin/security");
  const factor = user.factors?.find((f) => f.status === "verified");
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Security</h1>
        <p className="mt-1 text-sm text-slate-600">These settings are for your own admin account ({user.email}).</p>
      </div>
      <TwoStepSetup factorId={factor?.id ?? null} />
      <ChangePassword email={user.email ?? ""} />
    </div>
  );
}
