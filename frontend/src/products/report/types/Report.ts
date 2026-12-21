export type ReportType =
  | "sales-summary"
  | "sales-by-product"
  | "inventory-reorder"
  | "purchases-by-supplier";

export type DateRangeReportType = Exclude<ReportType, "inventory-reorder">;

export interface ReportOption {
  reportType: ReportType;
  title: string;
  description: string;
  permission: string;
  requiresDateRange: boolean;
}

export interface ReportDateRangeRequest {
  startDate: string;
  endDate: string;
}

export type ReportFormValues = ReportDateRangeRequest;

export type ReportCreateRequest =
  | ({ reportType: DateRangeReportType } & ReportDateRangeRequest)
  | { reportType: "inventory-reorder" };

export interface GeneratedReport {
  file: Blob;
  filename: string;
}
