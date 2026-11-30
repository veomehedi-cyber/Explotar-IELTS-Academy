/** Grey placeholder blocks shown while a page loads, so the screen is never blank. */
export function PageSkeleton({ variant = "page" }: { variant?: "page" | "dashboard" | "list" }) {
  return (
    <div className={variant === "page" ? "container-page py-8 sm:py-12" : ""} role="status" aria-live="polite" aria-label="Loading">
      <span className="sr-only">Loading…</span>
      {variant === "page" && (
        <>
          <div className="skeleton h-4 w-28" />
          <div className="skeleton mt-4 h-9 w-4/5 max-w-xl" />
          <div className="skeleton mt-3 h-5 w-3/5 max-w-md" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-40" />)}
          </div>
        </>
      )}
      {variant === "dashboard" && (
        <>
          <div className="skeleton h-8 w-48" />
          <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="skeleton h-56" />
            <div className="skeleton h-56" />
          </div>
        </>
      )}
      {variant === "list" && (
        <>
          <div className="skeleton h-8 w-40" />
          <div className="skeleton mt-6 h-11 w-full max-w-sm" />
          <div className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-20" />)}
          </div>
        </>
      )}
    </div>
  );
}
