import { FiArrowLeft, FiCheck, FiLoader } from "react-icons/fi";

interface ConfirmationStepProps {
  isSubmitting: boolean;
  confirmLabel: string;
  submittingLabel: string;
  onBack: () => void;
  onConfirm: () => void;
}

export function ConfirmationStep({
  isSubmitting,
  confirmLabel,
  submittingLabel,
  onBack,
  onConfirm,
}: ConfirmationStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm leading-6 text-muted">
        Are you sure you want to proceed?
      </p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
        >
          <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          disabled={isSubmitting}
          onClick={onConfirm}
        >
          {isSubmitting ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiCheck aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? submittingLabel : confirmLabel}
        </button>
      </div>
    </div>
  );
}
