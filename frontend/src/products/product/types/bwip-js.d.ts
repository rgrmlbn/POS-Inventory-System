declare module "bwip-js" {
  interface BarcodeOptions {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    includetext?: boolean;
    eclevel?: string;
    padding?: number;
  }

  type DrawingContext = object;

  export function code128(
    options: BarcodeOptions,
    drawing: DrawingContext,
  ): string;
  export function drawingSVG(): DrawingContext;
  export function toSVG(options: BarcodeOptions): string;
}
