import { redirect } from "next/navigation";

// Mock tests now live in the Mock Test portal.
export default function DashboardMockTests() {
  redirect("/mock-test");
}
