import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[var(--radius)] bg-[var(--shell-border)]",
        className
      )}
    />
  );
}

export function OfferCardSkeleton() {
  return (
    <div className="flex flex-col rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)] overflow-hidden">
      <div className="relative px-3 pt-3">
        <Skeleton className="absolute top-3 left-3 w-10 h-5" />
      </div>
      <Skeleton className="h-32 mx-3 mt-3" />
      <div className="flex flex-col flex-1 p-3 gap-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-24" />
        <div className="flex items-baseline gap-2 pt-1 border-t border-[var(--shell-border)]">
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-4 w-12" />
        </div>
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

export function SupermarketCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4 rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)]">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex flex-col gap-1.5 flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)]">
      <Skeleton className="w-12 h-12 rounded-full" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}
