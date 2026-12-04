import UPNG from 'upng-js';
import { MCP_MAX_BYTES, MCP_RECOMMENDED_MIN_PX } from '../constants';
import { loadImage } from './image';

export type FitMode = 'cover' | 'contain' | 'stretch';

export type OptimizeStrategy = 'best-mcp' | 'fixed-size';

export interface OptimizeInput {
  /** Data URL or blob URL */
  src: string;
  fit: FitMode;
  /** Used when fit is contain (letterbox). */
  background: string;
  /** best-mcp: largest square ≤10 KB (prefers ≥256). fixed-size: try this size first. */
  strategy: OptimizeStrategy;
  fixedSize?: number;
}

export interface OptimizeOutput {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  bytes: number;
  paletteColors: number;
  meetsMaxSize: boolean;
  meetsRecommendedDimensions: boolean;
  meetsMcpUpload: boolean;
  notes: string[];
}

function parseHexColor(hex: string): [number, number, number, number] {
  const m = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return [20, 20, 20, 255];
  let h = m[1];
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

function drawSquareRgba(
  img: HTMLImageElement,
  size: number,
  fit: FitMode,
  background: string,
): Uint8Array {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas not supported');

  const [r, g, b, a] = parseHexColor(background);
  ctx.fillStyle = `rgba(${r},${g},${b},${a / 255})`;
  ctx.fillRect(0, 0, size, size);

  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) throw new Error('Invalid image dimensions');

  let dx = 0;
  let dy = 0;
  let dw = size;
  let dh = size;

  if (fit === 'stretch') {
    ctx.drawImage(img, 0, 0, size, size);
  } else {
    const scale =
      fit === 'cover'
        ? Math.max(size / sw, size / sh)
        : Math.min(size / sw, size / sh);
    dw = Math.round(sw * scale);
    dh = Math.round(sh * scale);
    dx = Math.round((size - dw) / 2);
    dy = Math.round((size - dh) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  return new Uint8Array(ctx.getImageData(0, 0, size, size).data.buffer);
}

function encodePalettePng(rgba: Uint8Array, size: number, colors: number): ArrayBuffer {
  return UPNG.encode([rgba.buffer], size, size, colors);
}

function candidateSizes(strategy: OptimizeStrategy, fixedSize?: number): number[] {
  if (strategy === 'fixed-size' && fixedSize && fixedSize >= 16) {
    const s = Math.min(1024, Math.max(16, Math.round(fixedSize)));
    return [
      s,
      ...[512, 384, 320, 288, 256, 224, 192, 160, 128, 96, 80, 64, 48, 32].filter(
        (x) => x !== s,
      ),
    ];
  }
  return [512, 384, 320, 288, 256, 224, 192, 160, 128, 96, 80, 64, 48, 32];
}

const PALETTE_STEPS = [256, 192, 128, 96, 64, 48, 32, 24, 16, 8] as const;

export type McpEncodeEstimate = {
  bytes: number;
  width: number;
  height: number;
  paletteColors: number;
  meetsMaxSize: boolean;
  meetsRecommendedDimensions: boolean;
};

function findBestEncoding(
  img: HTMLImageElement,
  input: Pick<OptimizeInput, 'fit' | 'background' | 'strategy' | 'fixedSize'>,
): {
  best: { ab: ArrayBuffer; size: number; colors: number } | null;
  fallbackNote: string | null;
} {
  const sizes = candidateSizes(input.strategy, input.fixedSize);
  let best: { ab: ArrayBuffer; size: number; colors: number } | null = null;

  for (const size of sizes) {
    const rgba = drawSquareRgba(img, size, input.fit, input.background);
    for (const colors of PALETTE_STEPS) {
      const ab = encodePalettePng(rgba, size, colors);
      if (ab.byteLength > MCP_MAX_BYTES) continue;

      const better =
        !best ||
        size > best.size ||
        (size === best.size && colors > best.colors);

      if (better) {
        best = { ab, size, colors };
      }
    }
    if (best && best.size >= MCP_RECOMMENDED_MIN_PX) {
      break;
    }
  }

  if (best) {
    return { best, fallbackNote: null };
  }

  const tiny = 32;
  const rgba = drawSquareRgba(img, tiny, input.fit, input.background);
  const ab = encodePalettePng(rgba, tiny, 8);
  return {
    best: { ab, size: tiny, colors: 8 },
    fallbackNote:
      'Could not reach 10 KB under larger sizes; exported smallest aggressive palette at 32×32. Simplify artwork or use flat colors.',
  };
}

export async function estimateMcpPngSize(
  input: OptimizeInput,
): Promise<McpEncodeEstimate> {
  const img = await loadImage(input.src);
  const { best, fallbackNote } = findBestEncoding(img, input);
  if (!best) {
    return {
      bytes: MCP_MAX_BYTES + 1,
      width: 0,
      height: 0,
      paletteColors: 0,
      meetsMaxSize: false,
      meetsRecommendedDimensions: false,
    };
  }
  void fallbackNote;
  return {
    bytes: best.ab.byteLength,
    width: best.size,
    height: best.size,
    paletteColors: best.colors,
    meetsMaxSize: best.ab.byteLength <= MCP_MAX_BYTES,
    meetsRecommendedDimensions: best.size >= MCP_RECOMMENDED_MIN_PX,
  };
}

export async function optimizeForMcp(input: OptimizeInput): Promise<OptimizeOutput> {
  const img = await loadImage(input.src);
  const notes: string[] = [];
  const { best, fallbackNote } = findBestEncoding(img, input);

  if (!best) {
    throw new Error('Could not encode PNG');
  }

  if (fallbackNote) {
    notes.push(fallbackNote);
  } else if (best.size < MCP_RECOMMENDED_MIN_PX) {
    notes.push(
      `Under 10 KB at ${best.size}×${best.size}. ChatGPT recommends 256×256 or larger when possible; flat/simple icons fit easier.`,
    );
  } else {
    notes.push(`Optimized at ${best.size}×${best.size} with ${best.colors}-color palette.`);
  }

  const blob = new Blob([best.ab], { type: 'image/png' });
  const previewUrl = URL.createObjectURL(blob);
  const bytes = blob.size;
  const meetsMaxSize = bytes <= MCP_MAX_BYTES;
  const meetsRecommendedDimensions = best.size >= MCP_RECOMMENDED_MIN_PX;

  return {
    blob,
    previewUrl,
    width: best.size,
    height: best.size,
    bytes,
    paletteColors: best.colors,
    meetsMaxSize,
    meetsRecommendedDimensions,
    meetsMcpUpload: meetsMaxSize,
    notes,
  };
}

export function revokeOptimizePreview(output: OptimizeOutput | null): void {
  if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
}