import { AdminComingSoon } from "@/components/admin/coming-soon";
import { requireAdmin } from "@/lib/auth/session";

export default async function Page() {
  await requireAdmin("/admin/reviews-queue");
  return <AdminComingSoon title="Writing & speaking reviews" text="Score students' writing and speaking by IELTS criteria, add comments and voice feedback." />;
}
