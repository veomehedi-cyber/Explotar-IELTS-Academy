// Student portal access rules, shared by the guards and the admin/teacher screens.

export type AccessStatus = "active" | "suspended" | "expired";

/** True when the student may use the portal right now. */
export function hasAccess(status: string | null | undefined, expiresAt: string | null | undefined, now = Date.now()): boolean {
  if (status === "suspended" || status === "expired") return false;
  if (expiresAt && new Date(expiresAt).getTime() < now) return false;
  return true;
}

/** "4 days left · until 22 Dec 2026", "Expired 2 Dec 2026", "Suspended", "No end date". */
export function accessLabel(status: string | null | undefined, expiresAt: string | null | undefined, now = Date.now()): string {
  if (status === "suspended") return "Suspended";
  const date = expiresAt
    ? new Date(expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })
    : null;
  if (status === "expired") return date ? `Expired · ${date}` : "Expired";
  if (!expiresAt) return "Active · no end date";
  const ms = new Date(expiresAt).getTime() - now;
  if (ms < 0) return `Expired · ${date}`;
  const days = Math.ceil(ms / 864e5);
  return `${days} day${days === 1 ? "" : "s"} left · until ${date}`;
}
