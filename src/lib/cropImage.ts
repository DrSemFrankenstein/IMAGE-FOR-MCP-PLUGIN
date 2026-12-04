import { loadImage } from './image';

export type PixelCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** Square PNG data URL from a pixel crop region. */
export async function cropToSquareDataUrl(
  imageSrc: string,
  pixelCrop: PixelCrop,
): Promise<string> {
  const image = await loadImage(imageSrc);
  const rawSide = Math.max(1, Math.round(Math.min(pixelCrop.width, pixelCrop.height)));
  /** Cap working resolution — export scaler handles MCP sizes; keeps crop/estimate fast. */
  const side = Math.min(rawSide, 768);
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    rawSide,
    rawSide,
    0,
    0,
    side,
    side,
  );

  return canvas.toDataURL('image/png');
}