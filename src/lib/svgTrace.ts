import ImageTracer from 'imagetracerjs';
import { loadImage } from './image';
import type { FitMode } from './mcpOptimize';

const TRACE_OPTIONS = {
  pathomit: 8,
  colorsampling: 2,
  numberofcolors: 16,
  mincolorratio: 0.02,
  colorquantcycles: 3,
  scale: 1,
  linefilter: true,
  blurradius: 0,
  blurdelta: 0,
  strokewidth: 1,
  viewbox: true,
};

export async function traceToSvg(opts: {
  src: string;
  size: number;
  fit: FitMode;
  background: string;
}): Promise<string> {
  const img = await loadImage(opts.src);
  const canvas = document.createElement('canvas');
  canvas.width = opts.size;
  canvas.height = opts.size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  ctx.fillStyle = opts.background;
  ctx.fillRect(0, 0, opts.size, opts.size);

  const scale =
    opts.fit === 'cover'
      ? Math.max(opts.size / sw, opts.size / sh)
      : opts.fit === 'contain'
        ? Math.min(opts.size / sw, opts.size / sh)
        : opts.size / sw;
  const dw = opts.fit === 'stretch' ? opts.size : Math.round(sw * scale);
  const dh = opts.fit === 'stretch' ? opts.size : Math.round(sh * scale);
  const dx = Math.round((opts.size - dw) / 2);
  const dy = Math.round((opts.size - dh) / 2);
  ctx.drawImage(img, dx, dy, dw, dh);

  const imageData = ctx.getImageData(0, 0, opts.size, opts.size);
  return ImageTracer.imagedataToSVG(imageData, TRACE_OPTIONS);
}