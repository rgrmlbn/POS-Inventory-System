import { useEffect, useRef, useState } from "react";

interface SaleScanSessionCardProps {
  sessionId: string;
  closing: boolean;
  message: string | null;
  onClose: () => void;
}

export function SaleScanSessionCard({
  sessionId,
  closing,
  message,
  onClose,
}: SaleScanSessionCardProps) {
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const scannerUrl = `${window.location.origin}/sales/scan/${sessionId}`;

  useEffect(() => {
    let active = true;

    void import("@zxing/browser")
      .then(({ BrowserQRCodeSvgWriter }) => {
        if (!active || !qrCodeRef.current) return;

        const qrCode = new BrowserQRCodeSvgWriter().write(scannerUrl, 212, 212);
        qrCode.setAttribute(
          "aria-label",
          "Open the product scanner on your phone",
        );
        qrCode.setAttribute("role", "img");
        qrCodeRef.current.replaceChildren(qrCode);
      })
      .catch(() => {
        if (active) {
          setQrError(
            "Could not generate a QR code. Open the scanner link below.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [scannerUrl]);

  return (
    <div className="grid grid-cols-1 items-center gap-4 rounded-lg border border-border bg-page p-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <div
          ref={qrCodeRef}
          className="flex h-[220px] w-[220px] shrink-0 items-center justify-center self-center rounded-lg bg-white"
        />
      </div>
      <div className="min-w-0 flex flex-col gap-2 text-left text-sm leading-6">
        <p className="text-left text-sm font-semibold text-foreground">
          Connect your phone
        </p>
        <p className="text-muted">
          Sign in with an account that can create sales, then scan this QR code
          to open the product scanner.
        </p>
        <p className="break-all text-xs text-muted">Session: {sessionId}</p>
        <a
          className="break-all text-xs font-medium text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          href={scannerUrl}
          rel="noreferrer"
          target="_blank"
        >
          {scannerUrl}
        </a>
        {qrError && (
          <p className="text-sm text-danger" role="alert">
            {qrError}
          </p>
        )}
        <p className="text-xs text-muted">
          This scan session expires in 30 minutes.
        </p>
        <button
          className="inline-flex min-h-10 w-fit cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70"
          type="button"
          disabled={closing}
          onClick={onClose}
        >
          {closing ? "Ending scan session..." : "Finish phone scanning"}
        </button>
        {message && (
          <p className="text-sm text-foreground" role="status">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
