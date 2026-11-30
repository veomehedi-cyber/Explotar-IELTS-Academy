import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Loading() {
  return <div className="container-page py-8"><PageSkeleton variant="list" /></div>;
}
