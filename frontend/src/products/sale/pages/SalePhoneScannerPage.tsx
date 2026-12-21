import { Link, useParams } from "react-router-dom";
import { SalePhoneScanner } from "../components/SalePhoneScanner";

export function SalePhoneScannerPage() {
  const { sessionId } = useParams();

  if (!sessionId) {
    return <p className="text-sm text-danger">A scan session is required.</p>;
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 sm:gap-8">
      <header>
        <Link
          className="text-sm font-medium text-brand underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          to="/sales"
        >
          Back to sales
        </Link>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Product scanner
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Scan each product barcode. The product will appear in the sale on the
          other device.
        </p>
      </header>

      <section className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <SalePhoneScanner sessionId={sessionId} />
      </section>
    </div>
  );
}
