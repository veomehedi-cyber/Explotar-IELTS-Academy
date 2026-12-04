import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bpi_admin";

/** অ্যাডমিন পাসওয়ার্ড। প্রোডাকশনে ADMIN_PASSWORD না থাকলে অ্যাডমিন প্যানেল বন্ধ থাকে। */
export function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  if (p && p.length >= 8) return p;
  if (process.env.NODE_ENV !== "production") return "demo-admin";
  return null;
}

function token(password: string) {
  return createHmac("sha256", password).update("bpi-admin-session-v1").digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const p = adminPassword();
  return !!p && safeEqual(input, p);
}

export function sessionToken() {
  const p = adminPassword();
  return p ? token(p) : null;
}

export function isAdmin() {
  const t = sessionToken();
  const c = cookies().get(ADMIN_COOKIE)?.value;
  return !!t && !!c && safeEqual(c, t);
}
