import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { FiArrowLeft, FiCamera, FiCameraOff } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useScanSaleBarcodeMutation } from "../hooks/post/useScanSaleBarcodeMutation";

export function SaleScannerPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const cameraStartVersionRef = useRef(0);
  const lastBarcodeRef = useRef<{ barcode: string; scannedAt: number } | null>(
    null,
  );
  const { scanBarcode, scanning, error: sendError } =
    useScanSaleBarcodeMutation();
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastScannedBarcode, setLastScannedBarcode] = useState<string | null>(
    null,
  );

  useEffect(() => {
    return () => {
      cameraStartVersionRef.current += 1;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, []);

  async function startCamera() {
    const video = videoRef.current;
    if (!video || cameraStarting || cameraRunning) return;

    setCameraError(null);
    setCameraStarting(true);
    lastBarcodeRef.current = null;
    const cameraStartVersion = ++cameraStartVersionRef.current;

    try {
      const reader = new BrowserMultiFormatReader();
      const controls = await reader.decodeFromVideoDevice(
        undefined,
        video,
        (result) => {
          if (!result) {
            const lastScan = lastBarcodeRef.current;
            if (lastScan && Date.now() - lastScan.scannedAt > 500) {
              lastBarcodeRef.current = null;
            }
            return;
          }

          const barcode = result.getText().trim();
          if (!barcode) return;

          const now = Date.now();
          const lastScan = lastBarcodeRef.current;
          if (lastScan?.barcode === barcode) {
            lastScan.scannedAt = now;
            return;
          }

          lastBarcodeRef.current = { barcode, scannedAt: now };
          void scanBarcode(barcode)
            .then(() => setLastScannedBarcode(barcode))
            .catch(() => undefined);
        },
      );

      if (cameraStartVersionRef.current !== cameraStartVersion) {
        controls.stop();
        return;
      }

      controlsRef.current = controls;
      setCameraRunning(true);
    } catch {
      if (cameraStartVersionRef.current === cameraStartVersion) {
        setCameraError(
          "Could not start the camera. Allow camera access and try again.",
        );
      }
    } finally {
      if (cameraStartVersionRef.current === cameraStartVersion) {
        setCameraStarting(false);
      }
    }
  }

  function stopCamera() {
    cameraStartVersionRef.current += 1;
    controlsRef.current?.stop();
    controlsRef.current = null;
    setCameraRunning(false);
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-7">
      <header>
        <Link
          className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted transition hover:text-foreground"
          to="/sales"
        >
          <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to sales
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Sale barcode scanner
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Scanned products are added to the active sale form for your account.
        </p>
      </header>

      <p className="rounded-lg border border-border bg-page px-3.5 py-3 text-sm text-muted" role="status">
        Keep the sale form open. Each scan is sent to it using your signed-in account.
      </p>

      <div className="overflow-hidden rounded-xl border border-border bg-slate-950">
        <video
          ref={videoRef}
          aria-label="Live barcode camera view"
          autoPlay
          muted
          playsInline
          className="aspect-video w-full object-cover"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          type="button"
          disabled={cameraStarting || cameraRunning}
          onClick={() => void startCamera()}
        >
          <FiCamera aria-hidden="true" className="h-4 w-4" />
          {cameraStarting ? "Starting camera..." : "Start scanning"}
        </button>
        {cameraRunning && (
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand sm:w-auto"
            type="button"
            onClick={stopCamera}
          >
            <FiCameraOff aria-hidden="true" className="h-4 w-4" />
            Stop camera
          </button>
        )}
      </div>

      {cameraError && (
        <p className="text-sm text-danger" role="alert">
          {cameraError}
        </p>
      )}
      {sendError && (
        <p className="text-sm text-danger" role="alert">
          Could not send the scanned barcode. Check your connection and try scanning it again.
        </p>
      )}
      {scanning && (
        <p className="text-sm text-muted" role="status">
          Sending barcode...
        </p>
      )}
      {lastScannedBarcode && (
        <p className="rounded-lg border border-border bg-page px-3.5 py-3 text-sm text-foreground" role="status">
          Last scanned barcode: <strong>{lastScannedBarcode}</strong>
        </p>
      )}
      <p className="text-xs leading-5 text-muted">
        Keep this page open. The camera needs permission and a secure HTTPS
        connection, or localhost during development.
      </p>
    </section>
  );
}
