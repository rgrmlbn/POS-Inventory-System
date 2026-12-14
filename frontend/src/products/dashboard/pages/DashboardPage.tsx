import {
  RiAlertFill,
  RiBox3Fill,
  RiFundsBoxFill,
  RiShoppingBasket2Fill,
  RiShoppingCart2Fill,
  RiStackFill,
  RiLineChartFill,
} from "react-icons/ri";
import { TbCurrencyPeso } from "react-icons/tb";
import type { IconType } from "react-icons";
import { useDashboardQuery } from "../hooks/useDashboardQuery";
import { CategoryProductCountChart } from "../components/CategoryProductCountChart";
import { DashboardSkeleton } from "../components/DashboardSkeleton";

interface DashboardMetricItemProps {
  label: string;
  value: string;
  description: string;
  icon: IconType;
  iconClassName: string;
}

function DashboardMetricItem({
  label,
  value,
  description,
  icon: Icon,
  iconClassName,
}: DashboardMetricItemProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
          <dd className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </dd>
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
        >
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted sm:text-sm">
        {description}
      </p>
    </div>
  );
}

function formatAmount(value: number) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function DashboardPage() {
  const { dashboard, loading, error } = useDashboardQuery();

  const metrics: DashboardMetricItemProps[] = dashboard
    ? [
        {
          label: "Gross profit",
          value: formatAmount(dashboard.grossProfit),
          description: "Total sales revenue minus the cost of goods sold.",
          icon: RiFundsBoxFill,
          iconClassName: "bg-tone-teal-soft text-tone-teal",
        },
        {
          label: "Sales total amount",
          value: formatAmount(dashboard.saleTotalAmount),
          description: "Total amount recorded for sales.",
          icon: RiLineChartFill,
          iconClassName: "bg-tone-sky-soft text-tone-sky",
        },
        {
          label: "Out of stock",
          value: dashboard.outOfStockProductCount.toLocaleString(),
          description: "Products currently reported out of stock.",
          icon: RiAlertFill,
          iconClassName: "bg-tone-red-soft text-tone-red",
        },
        {
          label: "At or below reorder level",
          value: dashboard.belowReorderLevelProductCount.toLocaleString(),
          description:
            "Products that have reached or fallen below their reorder level.",
          icon: RiShoppingBasket2Fill,
          iconClassName: "bg-tone-orange-soft text-tone-orange",
        },
        {
          label: "Inventory value",
          value: formatAmount(dashboard.inventoryValue),
          description: "Current value of inventory on hand.",
          icon: TbCurrencyPeso,
          iconClassName: "bg-tone-green-soft text-tone-green",
        },
        {
          label: "Purchase total cost",
          value: formatAmount(dashboard.purchaseTotalCost),
          description: "Total cost recorded for purchases.",
          icon: RiShoppingCart2Fill,
          iconClassName: "bg-tone-amber-soft text-tone-amber",
        },
        {
          label: "Inventory quantity",
          value: dashboard.inventoryProductQuantity.toLocaleString(),
          description: "Total quantity recorded across inventory.",
          icon: RiStackFill,
          iconClassName: "bg-tone-violet-soft text-tone-violet",
        },
        {
          label: "Total products",
          value: dashboard.productCount.toLocaleString(),
          description: "Products registered in your catalog.",
          icon: RiBox3Fill,
          iconClassName: "bg-tone-blue-soft text-tone-blue",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand sm:text-sm">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          A summary of your products, inventory, purchases, and sales.
        </p>
      </header>

      {loading && !dashboard && <DashboardSkeleton />}

      {error && !dashboard && (
        <p
          className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-8 text-center text-sm text-danger"
          role="alert"
        >
          Failed to load dashboard.
        </p>
      )}

      {!loading && !error && !dashboard && (
        <p className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
          Dashboard data not found.
        </p>
      )}

      {dashboard && error && (
        <p
          className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
          role="status"
        >
          Could not refresh dashboard data. Showing the last available summary.
        </p>
      )}

      {dashboard && (
        <>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {metrics.map((metric) => (
              <DashboardMetricItem key={metric.label} {...metric} />
            ))}
          </dl>

          <CategoryProductCountChart
            counts={dashboard.productCountsByCategory}
          />
        </>
      )}
    </div>
  );
}
