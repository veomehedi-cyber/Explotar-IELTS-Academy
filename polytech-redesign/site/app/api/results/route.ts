import { NextResponse } from "next/server";
import { findResult } from "@/lib/results";
import { toAsciiDigits } from "@/lib/bn";

export const dynamic = "force-dynamic";

// সাধারণ রেট লিমিট: প্রতি আইপি থেকে মিনিটে ৩০টি খোঁজ
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; }
  h.n++;
  return h.n > 30;
}

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: "অনেকবার চেষ্টা করা হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।" }, { status: 429 });

  const url = new URL(req.url);
  const roll = toAsciiDigits(url.searchParams.get("roll") ?? "").trim();
  const semester = Number(toAsciiDigits(url.searchParams.get("semester") ?? ""));
  if (!/^\d{4,10}$/.test(roll)) return NextResponse.json({ error: "সঠিক রোল নম্বর লিখুন (শুধু সংখ্যা)।" }, { status: 400 });
  if (!(semester >= 1 && semester <= 8)) return NextResponse.json({ error: "পর্ব নির্বাচন করুন।" }, { status: 400 });

  try {
    const result = await findResult(roll, semester);
    if (!result) return NextResponse.json({ error: "এই রোল ও পর্বের কোনো ফলাফল পাওয়া যায়নি।" }, { status: 404 });
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: "সার্ভারে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" }, { status: 500 });
  }
}
