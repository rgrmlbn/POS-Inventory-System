import { useEffect, useId, useRef, type ReactNode } from "react";
import { FiX } from "react-icons/fi";

export interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "standard" | "wide";
}

export function Modal({
  title,
  onClose,
  children,
  size = "standard",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] ${
        size === "wide" ? "max-w-4xl" : "max-w-lg"
      } overflow-hidden border-0 bg-transparent p-0 text-foreground backdrop:bg-slate-950/60`}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;

        event.preventDefault();
        onClose();
      }}
    >
      <section className="flex max-h-[calc(100dvh_-_2rem)] min-h-0 w-full min-w-0 flex-col rounded-xl border border-border bg-surface p-5 sm:p-6">
        <header className="mb-5 flex shrink-0 items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold text-foreground">
            {title}
          </h2>
          <button
            aria-label={`Close ${title} dialog`}
            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-page hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            type="button"
            onClick={onClose}
          >
            <FiX aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 max-h-[calc(100dvh_-_10rem)] overflow-y-auto overscroll-contain">
          {children}
        </div>
      </section>
    </dialog>
  );
}
