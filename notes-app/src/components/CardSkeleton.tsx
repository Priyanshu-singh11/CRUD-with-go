export default function CardSkeleton() {
  return (
    <div className="relative">
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-surface-2" />
      <div className="flex h-[180px] flex-col gap-3 rounded-sm border border-border-soft bg-surface p-5 pt-6">
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-surface-2" />
        </div>
        <div className="h-3 w-16 animate-pulse rounded bg-surface-2" />
      </div>
    </div>
  );
}
