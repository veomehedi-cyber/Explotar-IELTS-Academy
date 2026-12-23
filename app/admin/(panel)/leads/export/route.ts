import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { leadQuery, readLeadFilters, type Lead } from "@/lib/admin/leads";

export const dynamic = "force-dynamic";

/** One CSV cell: quoted, and guarded against spreadsheet formula injection. */
function cell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.redirect(new URL("/login?next=/admin/leads", request.url));
  if (session.profile?.role !== "admin" || session.codePending) return new NextResponse("Forbidden", { status: 403 });

  const f = readLeadFilters(request.nextUrl.searchParams);
  const rows: Lead[] = [];
  // Page through everything that matches (1000 rows per request is Supabase's limit).
  for (let from = 0; ; from += 1000) {
    const { data, error } = await leadQuery(session.supabase, f).range(from, from + 999);
    if (error) return new NextResponse(`Export failed: ${error.message}`, { status: 500 });
    rows.push(...((data ?? []) as Lead[]));
    if (!data || data.length < 1000) break;
  }

  const header = ["Date (Bangladesh time)", "Name", "Phone", "Email", "City", "Interested in", "Form", "Status", "Message", "Notes"];
  const lines = rows.map((l) => [
    new Date(l.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: false }),
    l.full_name, l.phone, l.email, l.city, l.interested_in, l.source, l.status, l.message, l.admin_notes,
  ].map(cell).join(","));

  // BOM so Excel opens Bangla text correctly.
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="explotar-leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
