// Grey shapes shown by the loading.tsx files while a page is loading

function Box({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-raised ${className}`} />;
}

export function GridSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Box className="mb-6 h-8 w-48" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => <Box key={n} className="h-64" />)}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-8 md:grid-cols-2">
      <Box className="h-80" />
      <div className="space-y-4">
        <Box className="h-8 w-3/4" />
        <Box className="h-6 w-1/4" />
        <Box className="h-24" />
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-3">
      <Box className="mb-6 h-8 w-48" />
      {[1, 2, 3, 4, 5].map((n) => <Box key={n} className="h-12" />)}
    </div>
  );
}
