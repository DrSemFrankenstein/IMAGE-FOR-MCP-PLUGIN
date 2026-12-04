import { useCallback, useEffect, useRef, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { MCP_MAX_BYTES } from '../constants';
import { cropToSquareDataUrl } from '../lib/cropImage';
import { estimateMcpPngSize, type OptimizeStrategy } from '../lib/mcpOptimize';
import { Spinner } from './Spinner';

type Props = {
  imageSrc: string;
  strategy: OptimizeStrategy;
  fixedSize: number;
  background: string;
  onCropped: (dataUrl: string) => void;
};

type Estimate = {
  bytes: number;
  width: number;
  paletteColors: number;
  meetsMaxSize: boolean;
};

export function CropEditor({ imageSrc, strategy, fixedSize, background, onCropped }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixelCrop, setPixelCrop] = useState<Area | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCroppedRef = useRef(onCropped);
  onCroppedRef.current = onCropped;

  const onCropComplete = useCallback((_area: Area, areaPixels: Area) => {
    setPixelCrop(areaPixels);
  }, []);

  useEffect(() => {
    if (!pixelCrop?.width || !pixelCrop?.height) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void (async () => {
        setEstimating(true);
        try {
          const cropped = await cropToSquareDataUrl(imageSrc, pixelCrop);
          onCroppedRef.current(cropped);
          const est = await estimateMcpPngSize({
            src: cropped,
            fit: 'stretch',
            background,
            strategy,
            fixedSize,
          });
          setEstimate({
            bytes: est.bytes,
            width: est.width,
            paletteColors: est.paletteColors,
            meetsMaxSize: est.meetsMaxSize,
          });
        } catch {
          setEstimate(null);
        } finally {
          setEstimating(false);
        }
      })();
    }, 180);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [pixelCrop, imageSrc, background, strategy, fixedSize]);

  const kb = estimate ? (estimate.bytes / 1024).toFixed(2) : '—';
  const pillClass = estimate
    ? estimate.meetsMaxSize
      ? 'ok'
      : 'bad'
    : '';

  return (
    <div className="cropBlock">
      <div className="cropHeader">
        <span className="cropLabel">Crop</span>
        <span className={`cropSizePill ${pillClass}`}>
          {estimating ? (
            <>
              <Spinner size={14} /> …
            </>
          ) : (
            <>
              <strong>{kb} KB</strong>
              {estimate && (
                <span className="cropSizeMeta">
                  {estimate.width}px · ≤{MCP_MAX_BYTES / 1024} KB
                </span>
              )}
            </>
          )}
        </span>
      </div>
      <div className="cropStage">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="rect"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      </div>
      <div className="cropZoom">
        <span className="cropZoomLabel">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Crop zoom"
        />
      </div>
    </div>
  );
}