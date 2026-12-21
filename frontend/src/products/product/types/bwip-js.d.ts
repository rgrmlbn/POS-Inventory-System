declare module "bwip-js" {
  interface BarcodeOptions {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    includetext?: boolean;
  }

  type DrawingContext = object;

  export function code128(
    options: BarcodeOptions,
    drawing: DrawingContext,
  ): string;
  export function drawingSVG(): DrawingContext;
}
