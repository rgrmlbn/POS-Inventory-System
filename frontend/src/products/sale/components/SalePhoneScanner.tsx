import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { SaleScanMessage } from "../types/Sale";
import { SaleService } from "../services/SaleService";

interface SalePhoneScannerProps {
  sessionId: string;
}

export function SalePhoneScanner({ sessionId }: SalePhoneScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastBarcodeRef = useRef({ barcode: "", scannedAt: 0 });
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanMessage, setScanMessage] = useState<SaleScanMessage | null>(null);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    async function checkSession() {
      try {
        const sessionIsActive = await SaleService.isScanSessionActive(sessionId);
        if (!active) return;
        setCameraError(null);
        if (!sessionIsActive) {
          setScanning(false);
          setScanMessage({
            status: "SESSION_CLOSED",
            barcode: "",
            product: null,
            message: "The sale screen ended this scan session.",
          });
          return;
        }
      } catch {
        if (!active) return;
        setCameraError("Could not check the scan session. Retrying...");
      }

      if (active) {
        timeoutId = setTimeout(() => void checkSession(), 1000);
      }
    }

    void checkSession();

    return () => {
      active = false;
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [sessionId]);

  useEffect(() => {
    if (!scanning || !videoRef.current) return;

    let active = true;
    let stopScanner: (() => void) | undefined;

    async function startReader() {
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        if (!active || !videoRef.current) return;

        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result) => {
            if (!result || !active) return;

            const barcode = result.getText().trim();
            const now = Date.now();
            if (
              !barcode ||
              (lastBarcodeRef.current.barcode === barcode &&
                now - lastBarcodeRef.current.scannedAt < 1500)
            ) {
              return;
            }

            lastBarcodeRef.current = { barcode, scannedAt: now };
            setCameraError(null);
            void SaleService.scanBarcode(sessionId, barcode)
              .then((message) => {
                if (!active) return;
                setScanMessage(message);
                if (
                  message.status === "ERROR" ||
                  message.status === "SESSION_CLOSED"
                ) {
                  setScanning(false);
                }
              })
              .catch((error: unknown) => {
                if (!active) return;
                setCameraError(
                  axios.isAxiosError(error)
                    ? (error.response?.data?.message ??
                        "Could not send this barcode to the sale screen.")
                    : "Could not send this barcode to the sale screen.",
                );
              });
          },
        );
        if (!active) {
          controls.stop();
          return;
        }
        stopScanner = controls.stop;
      } catch (error: unknown) {
        if (active) {
          setScanning(false);
          setCameraError(
            error instanceof Error
              ? error.message
              : "Could not start the phone camera.",
          );
        }
      }
    }

    void startReader();

    return () => {
      active = false;
      stopScanner?.();
    };
  }, [scanning, sessionId]);

  function startScanning() {
    setCameraError(null);
    setScanning(true);
  }

  function stopScanning() {
    setScanning(false);
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">
          Scan session: <span className="break-all">{sessionId}</span>
        </p>
        <p className="text-sm text-muted" role="status">
          Scans are sent to the sale screen over HTTP.
        </p>
      </div>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        aria-label="Product barcode camera preview"
        className="aspect-video w-full rounded-xl bg-slate-950 object-cover"
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        {!scanning ? (
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
            type="button"
            disabled={!window.isSecureContext}
            onClick={startScanning}
          >
            Start camera
          </button>
        ) : (
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-auto"
            type="button"
            onClick={stopScanning}
          >
            Stop camera
          </button>
        )}
      </div>

      {cameraError && (
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {cameraError}
        </p>
      )}

      {scanMessage && (
        <div
          className={`rounded-lg border px-3.5 py-3 text-sm ${
            scanMessage.status === "PRODUCT_NOT_FOUND" ||
            scanMessage.status === "OUT_OF_STOCK" ||
            scanMessage.status === "ERROR" ||
            scanMessage.status === "SESSION_CLOSED"
              ? "border-danger/20 bg-danger/5 text-danger"
              : "border-border bg-page text-foreground"
          }`}
          role="status"
        >
          <p>{scanMessage.message}</p>
          {(scanMessage.status === "PRODUCT_SCANNED" ||
            scanMessage.status === "OUT_OF_STOCK") &&
            scanMessage.product && (
            <p className="mt-1 font-medium">
              {scanMessage.product.productName}
            </p>
          )}
          <p className="mt-1 break-all text-xs opacity-75">
            Barcode: {scanMessage.barcode}
          </p>
        </div>
      )}

      {!window.isSecureContext && (
        <p className="text-sm text-danger" role="alert">
          Camera access needs HTTPS. Open this page through a secure site to
          scan products.
        </p>
      )}
    </section>
  );
}
