import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_GEMINI_MODEL, MAX_UPLOAD_BYTES } from '../constants';
import { generateMcpIconWithGemini } from '../lib/gemini';
import { downloadBlob, readFileAsDataUrl } from '../lib/image';
import {
  optimizeForMcp,
  revokeOptimizePreview,
  type OptimizeOutput,
  type OptimizeStrategy,
} from '../lib/mcpOptimize';
import { traceToSvg } from '../lib/svgTrace';

export type Tab = 'optimize' | 'generate';

type ForgeState = {
  tab: Tab;
  setTab: (t: Tab) => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  geminiKey: string;
  setGeminiKey: (v: string) => void;
  geminiModel: string;
  setGeminiModel: (v: string) => void;
  rawDataUrl: string | null;
  sourceDataUrl: string | null;
  cropReady: boolean;
  pickFile: (file: File) => Promise<void>;
  setCroppedSource: (dataUrl: string) => void;
  background: string;
  setBackground: (c: string) => void;
  strategy: OptimizeStrategy;
  setStrategy: (s: OptimizeStrategy) => void;
  fixedSize: number;
  setFixedSize: (n: number) => void;
  prompt: string;
  setPrompt: (p: string) => void;
  busy: boolean;
  error: string | null;
  result: OptimizeOutput | null;
  svgMarkup: string | null;
  runOptimize: () => Promise<void>;
  runGenerate: () => Promise<void>;
  runTrace: () => Promise<void>;
  downloadPng: () => void;
  downloadSvg: () => void;
};

const ForgeContext = createContext<ForgeState | null>(null);

export function ForgeProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>('optimize');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState(DEFAULT_GEMINI_MODEL);
  const [rawDataUrl, setRawDataUrl] = useState<string | null>(null);
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [background, setBackground] = useState('#141414');
  const [strategy, setStrategy] = useState<OptimizeStrategy>('best-mcp');
  const [fixedSize, setFixedSize] = useState(256);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OptimizeOutput | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const setResultSafe = useCallback((next: OptimizeOutput | null) => {
    setResult((prev) => {
      revokeOptimizePreview(prev);
      return next;
    });
  }, []);

  const pickFile = useCallback(
    async (file: File) => {
      setError(null);
      setSvgMarkup(null);
      if (!file.type.startsWith('image/')) {
        setError('Please choose an image file.');
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setError('Image exceeds 15 MB limit.');
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      setRawDataUrl(dataUrl);
      setSourceDataUrl(null);
      setResultSafe(null);
    },
    [setResultSafe],
  );

  const setCroppedSource = useCallback(
    (dataUrl: string) => {
      setSourceDataUrl(dataUrl);
      setResultSafe(null);
      setSvgMarkup(null);
    },
    [setResultSafe],
  );

  const runOptimizeFromSrc = useCallback(
    async (src: string) => {
      setError(null);
      setSvgMarkup(null);
      setBusy(true);
      try {
        const out = await optimizeForMcp({
          src,
          fit: 'stretch',
          background,
          strategy,
          fixedSize,
        });
        setResultSafe(out);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Optimization failed');
      } finally {
        setBusy(false);
      }
    },
    [background, fixedSize, setResultSafe, strategy],
  );

  const runOptimize = useCallback(async () => {
    if (!sourceDataUrl) {
      setError('Adjust the crop first (wait for size estimate).');
      return;
    }
    await runOptimizeFromSrc(sourceDataUrl);
  }, [runOptimizeFromSrc, sourceDataUrl]);

  const runGenerate = useCallback(async () => {
    if (!geminiKey.trim()) {
      setError('Add your Gemini API key in Settings.');
      setSettingsOpen(true);
      return;
    }
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    setError(null);
    setSvgMarkup(null);
    try {
      const dataUrl = await generateMcpIconWithGemini({
        apiKey: geminiKey.trim(),
        model: geminiModel.trim() || DEFAULT_GEMINI_MODEL,
        prompt,
        signal: ac.signal,
      });
      setRawDataUrl(dataUrl);
      setSourceDataUrl(null);
      setTab('optimize');
      setResultSafe(null);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setBusy(false);
    }
  }, [geminiKey, geminiModel, prompt, setResultSafe]);

  const runTrace = useCallback(async () => {
    if (!sourceDataUrl) {
      setError('Upload or generate an image first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const svg = await traceToSvg({
        src: sourceDataUrl,
        size: result?.width ?? fixedSize,
        fit: 'stretch',
        background,
      });
      setSvgMarkup(svg);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'SVG trace failed');
    } finally {
      setBusy(false);
    }
  }, [background, fixedSize, result?.width, sourceDataUrl]);

  const downloadPng = useCallback(() => {
    if (!result) return;
    downloadBlob(result.blob, 'mcp-connector-icon.png');
  }, [result]);

  const downloadSvg = useCallback(() => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, 'icon-traced.svg');
  }, [svgMarkup]);

  const value = useMemo<ForgeState>(
    () => ({
      tab,
      setTab,
      settingsOpen,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
      geminiKey,
      setGeminiKey,
      geminiModel,
      setGeminiModel,
      rawDataUrl,
      sourceDataUrl,
      cropReady: Boolean(sourceDataUrl),
      pickFile,
      setCroppedSource,
      background,
      setBackground,
      strategy,
      setStrategy,
      fixedSize,
      setFixedSize,
      prompt,
      setPrompt,
      busy,
      error,
      result,
      svgMarkup,
      runOptimize,
      runGenerate,
      runTrace,
      downloadPng,
      downloadSvg,
    }),
    [
      tab,
      settingsOpen,
      geminiKey,
      geminiModel,
      rawDataUrl,
      sourceDataUrl,
      pickFile,
      setCroppedSource,
      background,
      strategy,
      fixedSize,
      prompt,
      busy,
      error,
      result,
      svgMarkup,
      runOptimize,
      runGenerate,
      runTrace,
      downloadPng,
      downloadSvg,
    ],
  );

  return <ForgeContext.Provider value={value}>{children}</ForgeContext.Provider>;
}

export function useForge(): ForgeState {
  const ctx = useContext(ForgeContext);
  if (!ctx) throw new Error('useForge must be used within ForgeProvider');
  return ctx;
}