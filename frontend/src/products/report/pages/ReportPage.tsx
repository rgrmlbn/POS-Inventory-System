import { useState } from "react";
import { Modal } from "../../../shared/components/Modal";
import { PdfPreviewModal } from "../../../shared/components/PdfPreviewModal";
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

export function ReportPage() {
  const { permissions } = useUserPermissionQuery();
  const [selectedReport, setSelectedReport] = useState<ReportOption | null>(null);
  const [previewReport, setPreviewReport] = useState<{
    title: string;
    report: GeneratedReport;
  } | null>(null);

  const availableReports = reportOptions.filter((report) =>
    permissions.includes(report.permission),
  );

  function handleReportGenerated(generatedReport: GeneratedReport) {
    if (!selectedReport) return;

    setPreviewReport({ title: selectedReport.title, report: generatedReport });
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
            Choose a report to set its options and preview or download a PDF.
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

      {previewReport && (
        <PdfPreviewModal
          title={`${previewReport.title} preview`}
          file={previewReport.report.file}
          filename={previewReport.report.filename}
          onClose={() => setPreviewReport(null)}
        />
      )}
    </div>
  );
}
