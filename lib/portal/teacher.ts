// Loads the classes and students a teacher can see (admins see every class).
import type { SupabaseClient } from "@supabase/supabase-js";

export type TeacherClass = {
  id: string; name: string; mode: string; seats_total: number | null; status: string; schedule: string | null; class_time: string | null;
  meeting_link: string | null; courses: { title: string } | null; branches: { name: string } | null; teacher: { full_name: string | null } | null;
};
export type TeacherStudent = {
  id: string; full_name: string | null; email: string | null; phone: string | null; student_code: string | null;
  status: string; access_expires_at: string | null; exam_type: string; created_at: string; plan_type: string | null; classes: string[];
};

export async function loadTeacherData(db: SupabaseClient, userId: string, isAdmin: boolean) {
  let q = db.from("batches").select("id, name, mode, seats_total, status, schedule, class_time, meeting_link, courses(title), branches(name), teacher:profiles!batches_teacher_id_fkey(full_name)")
    .neq("status", "archived").order("starts_on", { ascending: false });
  if (!isAdmin) q = q.eq("teacher_id", userId);
  const { data: classes } = await q.returns<TeacherClass[]>();
  const ids = (classes ?? []).map((c) => c.id);
  const { data: enr } = ids.length
    ? await db.from("enrollments").select("batch_id, user_id").in("batch_id", ids)
    : { data: [] as { batch_id: string; user_id: string }[] };
  const byStudent = new Map<string, string[]>();
  for (const e of enr ?? []) {
    const name = classes?.find((c) => c.id === e.batch_id)?.name ?? "";
    byStudent.set(e.user_id, [...(byStudent.get(e.user_id) ?? []), name]);
  }
  const studentIds = [...byStudent.keys()];
  const { data: profs } = studentIds.length
    ? await db.from("profiles").select("id, full_name, email, phone, student_code, status, access_expires_at, exam_type, created_at, plans(plan_type)").in("id", studentIds)
    : { data: [] };
  const students: TeacherStudent[] = ((profs ?? []) as unknown as (Omit<TeacherStudent, "classes" | "plan_type"> & { plans: { plan_type: string } | null })[])
    .map((p) => ({ ...p, plan_type: p.plans?.plan_type ?? null, classes: byStudent.get(p.id) ?? [] }))
    .sort((a, b) => (a.full_name ?? "").localeCompare(b.full_name ?? ""));
  const seatsUsed = new Map<string, number>();
  for (const e of enr ?? []) seatsUsed.set(e.batch_id, (seatsUsed.get(e.batch_id) ?? 0) + 1);
  return { classes: classes ?? [], students, seatsUsed };
}
