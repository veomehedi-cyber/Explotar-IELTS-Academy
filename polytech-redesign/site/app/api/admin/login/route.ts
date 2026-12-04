import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminPassword, checkPassword, sessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  if (!adminPassword()) return NextResponse.json({ error: "অ্যাডমিন প্যানেল চালু করা হয়নি (ADMIN_PASSWORD সেট করুন)।" }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  if (!checkPassword(String(body.password ?? ""))) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "পাসওয়ার্ড সঠিক নয়।" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sessionToken()!, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8,
  });
  return res;
}
