import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  page: number;
  totalPages: number;
  size: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export function Pagination({
  page,
  totalPages,
  size,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center justify-between gap-3 sm:justify-start">
        <button
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:text-foreground sm:text-sm"
          disabled={page === 0}
          type="button"
          onClick={() => onPageChange(page - 1)}
        >
          <FiChevronLeft aria-hidden="true" className="h-4 w-4" />
          Previous
        </button>

        <span
          className="whitespace-nowrap text-xs text-muted sm:text-sm"
          aria-live="polite"
        >
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>

        <button
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border disabled:hover:text-foreground sm:text-sm"
          disabled={page >= totalPages - 1}
          type="button"
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <FiChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <select
        aria-label="Items per page"
        className="min-h-11 w-full cursor-pointer rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-brand focus:ring-4 focus:ring-brand/15 sm:min-h-10 sm:w-auto sm:text-sm"
        value={size}
        onChange={(event) => onSizeChange(Number(event.target.value))}
      >
        <option value={5}>5 per page</option>
        <option value={10}>10 per page</option>
        <option value={20}>20 per page</option>
      </select>
    </nav>
  );
}
