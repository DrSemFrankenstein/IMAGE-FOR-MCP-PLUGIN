/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module 'upng-js' {
  export function encode(
    buffers: ArrayBuffer[],
    width: number,
    height: number,
    colorCount?: number,
  ): ArrayBuffer;
  export function decode(buffer: ArrayBuffer): {
    width: number;
    height: number;
    data: ArrayBuffer;
  };
}

declare module 'imagetracerjs' {
  const ImageTracer: {
    imageToSVG(
      url: string,
      callback: (svg: string) => void,
      options?: Record<string, unknown>,
    ): void;
    imagedataToSVG(
      imageData: ImageData,
      options?: Record<string, unknown>,
    ): string;
  };
  export default ImageTracer;
}