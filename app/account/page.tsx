import { redirect } from "next/navigation";

// The old account page now lives at /dashboard. Kept so existing links keep working.
export default async function AccountPage(props: { searchParams: Promise<{ notice?: string }> }) {
  const searchParams = await props.searchParams;
  redirect(searchParams.notice ? `/dashboard?notice=${encodeURIComponent(searchParams.notice)}` : "/dashboard");
}
