import axios from "axios";
import { Client, type IMessage } from "@stomp/stompjs";
import { AuthService } from "../../../user/auth/services/AuthService";

const SALE_SCANS_DESTINATION = "/user/queue/sale-scans";
// Matches USER_SALE_SCANS_DESTINATION in SaleScannerWebSocketDestinations.

interface SaleBarcodeScanResponse {
  barcode: string;
}

function createClient(
  onConnectionErrorChange: (hasError: boolean) => void,
  onConnectionChange: (connected: boolean) => void,
  onConnect: (client: Client) => void = () => {},
) {
  const accessToken = AuthService.getAccessToken();
  if (!accessToken) {
    onConnectionErrorChange(true);
    onConnectionChange(false);
    return null;
  }

  const brokerProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const client = new Client({
    brokerURL:
      import.meta.env.VITE_WS_URL ||
      `${brokerProtocol}//${window.location.host}/ws`,
    connectHeaders: {
      Authorization: `Bearer ${accessToken}`,
    },
    reconnectDelay: 5000,
    onConnect: () => {
      onConnectionErrorChange(false);
      onConnectionChange(true);
      onConnect(client);
    },
    onStompError: () => {
      onConnectionErrorChange(true);
      onConnectionChange(false);
    },
    onWebSocketClose: () => {
      onConnectionErrorChange(true);
      onConnectionChange(false);
    },
    onWebSocketError: () => {
      onConnectionErrorChange(true);
      onConnectionChange(false);
    },
  });

  client.activate();
  return client;
}

function readBarcodeResponse(message: IMessage): string | null {
  try {
    const response = JSON.parse(message.body) as SaleBarcodeScanResponse;
    return typeof response.barcode === "string" && response.barcode.trim()
      ? response.barcode.trim()
      : null;
  } catch {
    return null;
  }
}

export const SaleScannerService = {
  async sendBarcode(barcode: string) {
    await axios.post<void>("/api/v1/sales/scanner/barcode", { barcode });
  },

  subscribeToLiveUpdates(
    onBarcodeScan: (barcode: string) => void,
    onConnectionErrorChange: (hasError: boolean) => void,
    onConnectionChange: (connected: boolean) => void,
  ) {
    const client = createClient(
      onConnectionErrorChange,
      onConnectionChange,
      (connectedClient) => {
        connectedClient.subscribe(SALE_SCANS_DESTINATION, (message) => {
          const barcode = readBarcodeResponse(message);
          if (barcode) onBarcodeScan(barcode);
        });
      },
    );

    return () => {
      if (client) void client.deactivate();
    };
  },
};
