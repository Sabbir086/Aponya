import { RequestCardSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function OrganizationLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <RequestCardSkeleton />
        <RequestCardSkeleton />
      </div>
    </div>
  );
}
