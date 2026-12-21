import axios from "axios";
import { FiDownload, FiLoader, FiX } from "react-icons/fi";
import { useForm, useWatch } from "react-hook-form";
import { useGenerateReportMutation } from "../hooks/get/useGenerateReportMutation";
import type {
  GeneratedReport,
  ReportCreateRequest,
  ReportFormValues,
  ReportOption,
} from "../types/Report";

interface ReportCreateFormProps {
  report: ReportOption;
  onCancel: () => void;
  onSuccess: (generatedReport: GeneratedReport) => void;
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonthStartDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}-01`;
}

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function ReportCreateForm({
  report,
  onCancel,
  onSuccess,
}: ReportCreateFormProps) {
  const { generateReport, generating } = useGenerateReportMutation();
  const {
    register,
    handleSubmit,
    getValues,
    control,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ReportFormValues>({
    defaultValues: {
      startDate: getMonthStartDate(),
      endDate: getTodayDate(),
    },
  });
  const startDate = useWatch({ control, name: "startDate" });
  const endDate = useWatch({ control, name: "endDate" });

  function onSubmit(values: ReportFormValues) {
    clearErrors("root.server");

    let request: ReportCreateRequest;
    if (report.reportType === "inventory-reorder") {
      request = { reportType: report.reportType };
    } else {
      request = { reportType: report.reportType, ...values };
    }

    generateReport(request, {
      onSuccess,
      onError: (error) => {
        const message = axios.isAxiosError(error)
          ? "Could not generate this report. Please try again."
          : "Failed to generate this report.";

        setError("root.server", { type: "server", message });
      },
    });
  }

  return (
    <form
      className="flex w-full flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {report.requiresDateRange && (
        <>
          <p className="text-sm leading-6 text-muted">
            Choose the dates to include in this report.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="report-create-start-date"
              >
                Start date
              </label>
              <input
                id="report-create-start-date"
                aria-invalid={Boolean(errors.startDate)}
                aria-describedby={
                  errors.startDate ? "report-create-start-date-error" : undefined
                }
                className={getInputClass(Boolean(errors.startDate))}
                disabled={generating}
                max={endDate || undefined}
                type="date"
                {...register("startDate", {
                  required: "Start date is required",
                })}
              />
              {errors.startDate && (
                <p
                  id="report-create-start-date-error"
                  className="text-sm text-danger"
                >
                  {errors.startDate.message}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                className="text-xs font-medium text-foreground sm:text-sm"
                htmlFor="report-create-end-date"
              >
                End date
              </label>
              <input
                id="report-create-end-date"
                aria-invalid={Boolean(errors.endDate)}
                aria-describedby={
                  errors.endDate ? "report-create-end-date-error" : undefined
                }
                className={getInputClass(Boolean(errors.endDate))}
                disabled={generating}
                min={startDate || undefined}
                type="date"
                {...register("endDate", {
                  required: "End date is required",
                  validate: (endDate) =>
                    endDate >= getValues("startDate") ||
                    "End date must be on or after the start date",
                })}
              />
              {errors.endDate && (
                <p
                  id="report-create-end-date-error"
                  className="text-sm text-danger"
                >
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2 self-start rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:self-auto sm:text-sm"
          disabled={generating}
          type="submit"
        >
          {generating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiDownload aria-hidden="true" className="h-4 w-4" />
          )}
          {generating ? "Generating..." : "Generate PDF"}
        </button>
        <button
          className="inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:self-auto sm:text-sm"
          disabled={generating}
          onClick={onCancel}
          type="button"
        >
          <FiX aria-hidden="true" className="h-4 w-4" />
          Cancel
        </button>
      </div>

      {errors.root?.server && (
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
