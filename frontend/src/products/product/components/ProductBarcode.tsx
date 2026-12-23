import { code128, drawingSVG } from "bwip-js";
import { FiPrinter } from "react-icons/fi";
import { createPortal } from "react-dom";

interface ProductBarcodeProps {
  value: string;
}

function generateBarcode(value: string, height: number): string | null {
  try {
    const svg = code128(
      {
        bcid: "code128",
        text: value,
        scale: 3,
        height,
        includetext: false,
      },
      drawingSVG(),
    );

    // return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  } catch {
    return null;
  }
}

export function ProductBarcode({ value }: ProductBarcodeProps) {
  const barcodeImage = generateBarcode(value, 8);
  const printBarcodeImage = generateBarcode(value, 16);

  return (
    <>
      <div className="rounded-lg border border-border bg-page/50 p-3.5 text-foreground shadow-sm sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-xs font-medium text-muted sm:text-sm">Barcode</dt>
          <button
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70"
            type="button"
            disabled={!barcodeImage || !printBarcodeImage}
            onClick={() => window.print()}
          >
            <FiPrinter aria-hidden="true" className="h-4 w-4" />
            Print barcode
          </button>
        </div>
        <dd className="mt-2">
          {barcodeImage ? (
            <img
              className="h-auto max-w-full"
              src={barcodeImage}
              alt={`Barcode for ${value}`}
            />
          ) : (
            <p className="text-xs text-danger" role="status">
              Could not render this barcode.
            </p>
          )}
          <p className="mt-1 break-all text-sm font-semibold text-foreground sm:text-base">
            {value}
          </p>
        </dd>
      </div>
      {printBarcodeImage &&
        createPortal(
          <div className="fixed inset-0 z-[9999] hidden items-center justify-center bg-white p-8 text-black print:flex">
            <div className="flex flex-col items-center gap-3">
              <img
                className="h-auto max-h-[70vh] w-[80vw] max-w-[900px]"
                src={printBarcodeImage}
                alt={`Barcode for ${value}`}
              />
              <p className="text-center text-base font-semibold">{value}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
