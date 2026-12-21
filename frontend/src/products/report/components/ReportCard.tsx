import { FiFileText, FiPlus } from "react-icons/fi";

interface ReportCardProps {
  title: string;
  description: string;
  onGenerate: () => void;
}

export function ReportCard({
  title,
  description,
  onGenerate,
}: ReportCardProps) {
  return (
    <article className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-page p-4 sm:p-5">
      <div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
          <FiFileText aria-hidden="true" className="h-5 w-5" />
        </span>
        <h3 className="mt-4 text-base font-semibold text-foreground">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </div>

      <button
        className="inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:text-sm"
        onClick={onGenerate}
        type="button"
      >
        <FiPlus aria-hidden="true" className="h-4 w-4" />
        Generate report
      </button>
    </article>
  );
}
