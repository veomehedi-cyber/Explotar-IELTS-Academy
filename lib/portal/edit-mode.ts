import { cookies } from "next/headers";

/** Admins see the student portal with Add / Edit controls unless they switch edit mode off. */
export const EDIT_COOKIE = "portal_edit";
export async function isEditMode(role?: string | null) {
  return role === "admin" && (await cookies()).get(EDIT_COOKIE)?.value !== "off";
}

/** Links from the portal into the admin editors, pre-filled for the place the admin clicked. */
export const adminNewSet = (skill: string, part: number | string) => `/admin/practice_sets/new?skill=${skill}&part=${part}`;
export const adminNewMock = (mode: "full" | "sectional", skill?: string) => `/admin/portal_mock_tests/new?mode=${mode}${skill ? `&skill=${skill}` : ""}`;
export const adminEditSet = (id: string) => `/admin/practice_sets/${id}`;
export const adminEditMock = (id: string) => `/admin/portal_mock_tests/${id}`;
export const ADMIN_IMPORT_PDF = "/admin/mock-test/import";
