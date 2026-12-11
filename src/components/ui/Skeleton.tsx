import * as React from "react";

export function Skeleton({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={`aponya-skeleton rounded-lg ${className}`}
      {...props}
    />
  );
}

export function RequestCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-sand bg-surface p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-28 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mb-2 h-6 w-4/5" />
      <Skeleton className="mb-1.5 h-4 w-full" />
      <Skeleton className="mb-5 h-4 w-2/3" />
      <div className="flex items-center justify-between border-t border-sand-soft pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>
    </div>
  );
}
