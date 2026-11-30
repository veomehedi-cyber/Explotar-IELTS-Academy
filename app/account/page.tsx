import { redirect } from "next/navigation";

// The old account page now lives at /dashboard. Kept so existing links keep working.
export default function AccountPage({ searchParams }: { searchParams: { notice?: string } }) {
  redirect(searchParams.notice ? `/dashboard?notice=${encodeURIComponent(searchParams.notice)}` : "/dashboard");
}
