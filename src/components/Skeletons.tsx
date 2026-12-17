export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-busy="true" aria-label="Loading meals">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card space-y-4">
          <div className="skeleton aspect-[4/3] w-full" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-6 w-3/4" />
            <div className="skeleton h-4 w-full" />
          </div>
          <div className="skeleton h-11 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ImpactStripSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4" aria-busy="true" aria-label="Loading impact summary">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="card space-y-2">
          <div className="skeleton h-3.5 w-24" />
          <div className="skeleton h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export function VoucherSkeleton() {
  return (
    <div className="card max-w-md mx-auto space-y-5" aria-busy="true" aria-label="Loading voucher">
      <div className="skeleton h-6 w-48 mx-auto" />
      <div className="skeleton h-52 w-52 mx-auto rounded-2xl" />
      <div className="skeleton h-12 w-full" />
      <div className="skeleton h-11 w-full rounded-full" />
    </div>
  );
}
