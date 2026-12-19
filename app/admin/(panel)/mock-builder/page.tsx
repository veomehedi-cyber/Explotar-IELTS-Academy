import { AdminComingSoon } from "@/components/admin/coming-soon";
import { requireAdmin } from "@/lib/auth/session";

export default async function Page() {
  await requireAdmin("/admin/mock-builder");
  return <AdminComingSoon title="Mock test builder" text="Build full and sectional mock tests from the question bank, with timing, attempts, categories and premium access." />;
}
