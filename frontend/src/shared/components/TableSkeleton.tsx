interface TableSkeletonProps {
  columnCount: number;
  label: string;
  rowCount?: number;
}

const skeletonWidths = ["w-2/3", "w-3/4", "w-1/2", "w-5/6", "w-3/5"];

export function TableSkeleton({
  columnCount,
  label,
  rowCount = 5,
}: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <tr className="border-t border-border" key={rowIndex}>
          {Array.from({ length: columnCount }, (_, columnIndex) => (
            <td
              className="px-3 py-4 sm:px-6"
              key={`${rowIndex}-${columnIndex}`}
            >
              {rowIndex === 0 && columnIndex === 0 && (
                <span className="sr-only" role="status">
                  {label}
                </span>
              )}
              <span
                aria-hidden="true"
                className={`block h-4 rounded bg-border motion-safe:animate-pulse ${
                  skeletonWidths[(rowIndex + columnIndex) % skeletonWidths.length]
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
