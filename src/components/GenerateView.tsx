import { useForge } from '../hooks/useForge';
import { ChatGptMcpRequirements } from './ChatGptMcpRequirements';
import { WandSparklesIcon } from './WandSparklesIcon';
import { Spinner } from './Spinner';

export function GenerateView() {
  const f = useForge();

  return (
    <section className="view">
      <ChatGptMcpRequirements />
      <p className="notice generateLead">
        Generate a draft with <strong>Gemini</strong> (BYOK), then crop and export on{' '}
        <strong>Optimize</strong>. API key in Settings.
      </p>

      <div className="fieldGroup">
        <label htmlFor="prompt">Icon description</label>
        <textarea
          id="prompt"
          rows={4}
          value={f.prompt}
          onChange={(e) => f.setPrompt(e.target.value)}
          placeholder="e.g. minimalist teal plug linked to a cloud"
        />
      </div>

      <button
        type="button"
        className="btn primary"
        style={{ width: '100%' }}
        disabled={f.busy || !f.prompt.trim()}
        onClick={() => void f.runGenerate()}
      >
        {f.busy ? (
          <>
            <Spinner size={18} /> Generating & optimizing…
          </>
        ) : (
          <>
            <WandSparklesIcon size={18} /> Generate with Gemini
          </>
        )}
      </button>

      {f.error && <p className="errorText">{f.error}</p>}

      <p className="notice" style={{ marginTop: 12 }}>
        After generation, open <strong>Optimize</strong> to crop, check the size estimate, then export
        PNG or SVG.
      </p>
    </section>
  );
}