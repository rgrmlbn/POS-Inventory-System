import type { ReactNode } from "react";

interface TransactionSummaryItem {
  label: string;
  value: string | number;
}

interface TransactionSummaryProps {
  title: string;
  items: TransactionSummaryItem[];
  children?: ReactNode;
}

export function TransactionSummary({
  title,
  items,
  children,
}: TransactionSummaryProps) {
  return (
    <aside className="min-w-0 rounded-xl border border-border bg-page/30 p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <dl className="mt-4 flex flex-col gap-3">
        {items.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-border bg-surface p-3.5 sm:p-4"
          >
            <dt className="text-xs font-medium text-muted sm:text-sm">
              {label}
            </dt>
            <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </aside>
  );
}
