import { useState } from "react";
import { FiCheck } from "react-icons/fi";
import { Modal } from "../../../shared/components/Modal";
import { useUserPermissionQuery } from "../../../user/permission/hooks/get/useUserPermissionQuery";
import { ReportCard } from "../components/ReportCard";
import { ReportCreateForm } from "../components/ReportCreateForm";
import type { GeneratedReport, ReportOption } from "../types/Report";

const reportOptions: ReportOption[] = [
  {
    reportType: "sales-summary",
    title: "Sales summary",
    description:
      "Review sales totals, discounts, cost of goods sold, and gross profit by date and payment method.",
    permission: "SALE_READ",
    requiresDateRange: true,
  },
  {
    reportType: "sales-by-product",
    title: "Sales by product",
    description:
      "Compare product quantities sold, net sales, cost, and gross profit for a selected period.",
    permission: "SALE_READ",
    requiresDateRange: true,
  },
  {
    reportType: "inventory-reorder",
    title: "Inventory and reorder status",
    description:
      "View current stock quantities, reorder levels, and inventory cost and retail values.",
    permission: "INVENTORY_READ",
    requiresDateRange: false,
  },
  {
    reportType: "purchases-by-supplier",
    title: "Purchases by supplier",
    description:
      "Review purchase quantities and costs by supplier for a selected period.",
    permission: "PURCHASE_READ",
    requiresDateRange: true,
  },
];

function downloadReport(report: GeneratedReport) {
  const url = URL.createObjectURL(report.file);
  const link = document.createElement("a");
  link.href = url;
  link.download = report.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ReportPage() {
  const { permissions } = useUserPermissionQuery();
  const [selectedReport, setSelectedReport] = useState<ReportOption | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const availableReports = reportOptions.filter((report) =>
    permissions.includes(report.permission),
  );

  function handleReportGenerated(generatedReport: GeneratedReport) {
    if (!selectedReport) return;

    downloadReport(generatedReport);
    setSuccessMessage(`${selectedReport.title} downloaded successfully.`);
    setSelectedReport(null);
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Reports
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Generate PDF reports for your sales, inventory, and purchases.
        </p>
      </header>

      <section
        aria-labelledby="report-management-title"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-4 py-5 sm:px-6 sm:py-6">
          <h2
            id="report-management-title"
            className="text-lg font-semibold text-foreground"
          >
            Generate reports
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Choose a report to set its options and download a PDF.
          </p>
        </div>

        {availableReports.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6">
            {availableReports.map((report) => (
              <ReportCard
                key={report.reportType}
                title={report.title}
                description={report.description}
                onGenerate={() => setSelectedReport(report)}
              />
            ))}
          </div>
        ) : (
          <p className="px-4 py-8 text-center text-sm text-muted sm:px-6">
            No reports are available for your account.
          </p>
        )}
      </section>

      {selectedReport && (
        <Modal
          title={`Generate ${selectedReport.title}`}
          onClose={() => setSelectedReport(null)}
        >
          <ReportCreateForm
            report={selectedReport}
            onCancel={() => setSelectedReport(null)}
            onSuccess={handleReportGenerated}
          />
        </Modal>
      )}

      {successMessage && (
        <Modal title="Success" onClose={() => setSuccessMessage(null)}>
          <div className="flex flex-col gap-5">
            <p
              className="flex items-center gap-3 text-sm leading-6 text-foreground"
              role="status"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600"
              >
                <FiCheck className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">{successMessage}</span>
            </p>
            <div className="flex justify-end">
              <button
                className="inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:text-sm"
                type="button"
                onClick={() => setSuccessMessage(null)}
              >
                <FiCheck aria-hidden="true" className="h-4 w-4" />
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
