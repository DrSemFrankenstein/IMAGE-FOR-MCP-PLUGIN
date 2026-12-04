import { useForge } from '../hooks/useForge';
import { CropEditor } from './CropEditor';
import { Icon } from './Icon';
import { Spinner } from './Spinner';
import { MCP_MAX_BYTES, MCP_RECOMMENDED_MIN_PX } from '../constants';

export function OptimizeView() {
  const f = useForge();
  const cropping = Boolean(f.rawDataUrl);

  const badge = f.result ? (f.result.meetsMcpUpload ? 'ok' : 'bad') : null;

  return (
    <section className="view optimizeView">
      {!cropping && (
        <p className="reqBanner reqBannerCompact">
          MCP upload: PNG ≤{MCP_MAX_BYTES / 1024} KB, best ≥{MCP_RECOMMENDED_MIN_PX}px.
        </p>
      )}

      {cropping ? (
        <div className="uploadBar">
          <span className="uploadBarLabel">Image loaded</span>
          <label className="btn btnCompact">
            Change
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="srOnly"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void f.pickFile(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      ) : (
        <label className="dropzone dropzoneCompact">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="srOnly"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void f.pickFile(file);
              e.target.value = '';
            }}
          />
          <Icon name="upload" size={24} />
          <span className="dropTitle">Upload image</span>
        </label>
      )}

      {f.rawDataUrl && (
        <>
          <CropEditor
            imageSrc={f.rawDataUrl}
            strategy={f.strategy}
            fixedSize={f.fixedSize}
            background={f.background}
            onCropped={f.setCroppedSource}
          />
          <details className="exportDetails">
            <summary>Export settings</summary>
            <div className="fieldGroup">
              <label htmlFor="strategy">PNG size strategy</label>
              <select
                id="strategy"
                value={f.strategy}
                onChange={(e) => f.setStrategy(e.target.value as typeof f.strategy)}
              >
                <option value="best-mcp">Auto — largest ≤10 KB (prefers 256+)</option>
                <option value="fixed-size">Fixed size, fall back if needed</option>
              </select>
            </div>
            <div className="fieldGroup">
              <label htmlFor="fixed">Output edge (px)</label>
              <input
                id="fixed"
                type="number"
                min={32}
                max={1024}
                step={1}
                value={f.fixedSize}
                onChange={(e) => f.setFixedSize(Number(e.target.value) || 256)}
              />
            </div>
          </details>
        </>
      )}

      {!cropping && (
        <>
          <div className="fieldGroup">
            <label htmlFor="strategy">PNG size strategy</label>
            <select
              id="strategy-pre"
              value={f.strategy}
              onChange={(e) => f.setStrategy(e.target.value as typeof f.strategy)}
            >
              <option value="best-mcp">Auto — largest ≤10 KB (prefers 256+)</option>
              <option value="fixed-size">Fixed size, fall back if needed</option>
            </select>
          </div>
          <div className="fieldGroup">
            <label htmlFor="fixed-pre">Output edge (px)</label>
            <input
              id="fixed-pre"
              type="number"
              min={32}
              max={1024}
              step={1}
              value={f.fixedSize}
              onChange={(e) => f.setFixedSize(Number(e.target.value) || 256)}
            />
          </div>
        </>
      )}

      {f.cropReady && (
        <div className="actionGrid">
          <button
            type="button"
            className="btn primary"
            disabled={f.busy}
            onClick={() => void f.runOptimize()}
          >
            {f.busy ? <Spinner size={18} /> : <Icon name="image" size={18} />}
            MCP PNG
          </button>
          <button
            type="button"
            className="btn accent"
            disabled={f.busy}
            onClick={() => void f.runTrace()}
          >
            {f.busy ? <Spinner size={18} /> : <Icon name="wand" size={18} />}
            SVG
          </button>
        </div>
      )}

      {f.error && <p className="errorText">{f.error}</p>}

      {f.svgMarkup && (
        <div className="resultCard">
          <h3 className="resultTitle">SVG export</h3>
          <div
            className="previewFrame svgPreview"
            dangerouslySetInnerHTML={{ __html: f.svgMarkup }}
          />
          <button
            type="button"
            className="btn accent"
            style={{ width: '100%' }}
            onClick={() => f.downloadSvg()}
          >
            <Icon name="download" size={18} /> Download SVG
          </button>
        </div>
      )}

      {f.result && (
        <div className="resultCard">
          <h3 className="resultTitle">MCP PNG</h3>
          <div className="previewFrame">
            <img
              src={f.result.previewUrl}
              alt="Optimized MCP icon"
              width={f.result.width}
              height={f.result.height}
              className="iconPreview"
              style={{ imageRendering: f.result.width <= 64 ? 'pixelated' : 'auto' }}
            />
          </div>
          <p className={`statusPill ${badge}`}>
            {(f.result.bytes / 1024).toFixed(2)} KB · {f.result.width}×{f.result.height}
          </p>
          <button
            type="button"
            className="btn primary"
            style={{ width: '100%' }}
            onClick={() => f.downloadPng()}
          >
            <Icon name="download" size={18} /> Download MCP PNG
          </button>
        </div>
      )}
    </section>
  );
}