"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { EDIT_COOKIE } from "@/lib/portal/edit-mode";

export async function setPortalEditMode(on: boolean) {
  const { profile } = await requireUser("/mock-test");
  if (profile?.role !== "admin") return;
  (await cookies()).set(EDIT_COOKIE, on ? "on" : "off", { path: "/", httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/mock-test", "layout");
}
