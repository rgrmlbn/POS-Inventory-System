const chartBarHeights = ["35%", "65%", "48%", "82%", "56%"];

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6 sm:gap-8">
      <span className="sr-only" role="status">
        Loading dashboard...
      </span>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
            key={index}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-border motion-safe:animate-pulse" />
                <div className="h-8 w-1/2 rounded bg-border motion-safe:animate-pulse" />
              </div>
              <div className="h-10 w-10 shrink-0 rounded-lg bg-border motion-safe:animate-pulse" />
            </div>
            <div className="mt-3 h-3 w-full rounded bg-border motion-safe:animate-pulse" />
            <div className="mt-2 h-3 w-4/5 rounded bg-border motion-safe:animate-pulse" />
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div aria-hidden="true">
          <div className="h-5 w-44 rounded bg-border motion-safe:animate-pulse" />
          <div className="mt-2 h-4 w-64 max-w-full rounded bg-border motion-safe:animate-pulse" />

          <div className="mt-6 overflow-x-auto">
            <div className="min-w-[32rem] pt-2">
              <div className="relative ml-10 h-44">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    className="absolute inset-x-0 border-t border-border"
                    key={line}
                    style={{ top: `${line * 25}%` }}
                  />
                ))}
                <div className="absolute inset-0 flex items-end gap-4 border-b border-border">
                  {chartBarHeights.map((height, index) => (
                    <div className="relative h-full flex-1" key={index}>
                      <div
                        className="absolute bottom-0 left-1/2 w-2/3 -translate-x-1/2 rounded-t-md bg-border motion-safe:animate-pulse"
                        style={{ height }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="ml-10 flex gap-4 pt-2">
                {chartBarHeights.map((_, index) => (
                  <div className="flex-1" key={index}>
                    <div className="mx-auto h-3 w-3/4 rounded bg-border motion-safe:animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
