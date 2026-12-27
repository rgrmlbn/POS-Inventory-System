import { useEffect, useRef, useState } from "react";
import { SaleScannerService } from "../services/SaleScannerService";

export function useSaleScannerLiveUpdates(
  onBarcodeScan: (barcode: string) => void,
  enabled = true,
) {
  const onBarcodeScanRef = useRef(onBarcodeScan);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    onBarcodeScanRef.current = onBarcodeScan;
  }, [onBarcodeScan]);

  useEffect(() => {
    if (!enabled) return;

    return SaleScannerService.subscribeToLiveUpdates(
      (barcode) => onBarcodeScanRef.current(barcode),
      setConnectionError,
      setConnected,
    );
  }, [enabled]);

  return { connected, connectionError };
}
