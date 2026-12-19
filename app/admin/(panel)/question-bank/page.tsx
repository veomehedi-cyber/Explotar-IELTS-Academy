import { AdminComingSoon } from "@/components/admin/coming-soon";
import { requireAdmin } from "@/lib/auth/session";

export default async function Page() {
  await requireAdmin("/admin/question-bank");
  return <AdminComingSoon title="Question bank" text="Create Listening, Reading, Writing and Speaking practice sets: audio, passages, every IELTS question type and answer keys with accepted spellings." />;
}
