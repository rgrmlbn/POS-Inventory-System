interface CategoryProductCountChartProps {
  counts: Record<string, number>;
}

const barColors = [
  "bg-tone-blue/60",
  "bg-tone-violet/60",
  "bg-tone-teal/60",
  "bg-tone-amber/60",
  "bg-tone-orange/60",
  "bg-tone-sky/60",
  "bg-tone-green/60",
  "bg-tone-red/60",
];

export function CategoryProductCountChart({
  counts,
}: CategoryProductCountChartProps) {
  const categories = Object.entries(counts);
  const maxCount = Math.max(...categories.map(([, count]) => count), 0);
  const step = Math.max(1, Math.ceil(maxCount / 3));
  const chartMax = step * 4;
  const range = [4, 3, 2, 1, 0].map((number) => number * step);

  return (
    <section
      aria-labelledby="category-product-count-title"
      className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
    >
      <div>
        <h2
          id="category-product-count-title"
          className="text-base font-semibold text-foreground sm:text-lg"
        >
          Products by category
        </h2>
        <p className="mt-1 text-sm text-muted">
          Number of products in each category.
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No category data available.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="min-w-[32rem] pt-2">
            <div className="relative ml-10 h-44">
              {range.map((number, index) => (
                <div
                  key={number}
                  className="absolute inset-x-0 border-t border-border"
                  style={{ top: `${index * 25}%` }}
                >
                  <span className="absolute -left-10 -top-2 w-8 text-right text-xs tabular-nums text-muted">
                    {number.toLocaleString()}
                  </span>
                </div>
              ))}

              <ul className="absolute inset-0 flex items-end gap-4 border-b border-border">
                {categories.map(([categoryName, count], index) => {
                  const height = (count / chartMax) * 100;
                  const color = barColors[index % barColors.length];

                  return (
                    <li key={categoryName} className="relative h-full flex-1">
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-semibold tabular-nums text-foreground"
                        style={{ bottom: `calc(${height}% + 0.25rem)` }}
                      >
                        {count.toLocaleString()}
                      </span>
                      <div
                        aria-hidden="true"
                        className={`absolute bottom-0 left-1/2 w-2/3 -translate-x-1/2 rounded-t-md ${color}`}
                        style={{ height: `${height}%` }}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>

            <ul className="ml-10 flex gap-4">
              {categories.map(([categoryName]) => (
                <li
                  key={categoryName}
                  className="min-w-0 flex-1 break-words pt-2 text-center text-xs text-muted"
                >
                  {categoryName}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
