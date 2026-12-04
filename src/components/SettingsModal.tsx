import { Icon } from './Icon';
import { useForge } from '../hooks/useForge';
import { DEFAULT_GEMINI_MODEL } from '../constants';

export function SettingsModal() {
  const f = useForge();
  if (!f.settingsOpen) return null;

  return (
    <div className="modal" role="dialog" aria-modal aria-labelledby="settings-title">
      <div className="dialog settingsDialog">
        <div className="row" style={{ marginBottom: 8 }}>
          <h2 id="settings-title" className="grow" style={{ margin: 0 }}>
            API & settings
          </h2>
          <button
            type="button"
            className="btn ghost iconbtn"
            onClick={f.closeSettings}
            aria-label="Close settings"
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <p className="notice">
          Keys stay in this tab&apos;s memory only. They are not saved to localStorage.
        </p>

        <div className="fieldGroup">
          <label htmlFor="gemini-key">Gemini API key (optional, for Generate tab)</label>
          <a
            className="keyLink"
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get a key from Google AI Studio
          </a>
          <input
            id="gemini-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={f.geminiKey}
            onChange={(e) => f.setGeminiKey(e.target.value)}
            placeholder="AIza…"
          />
        </div>

        <div className="fieldGroup">
          <label htmlFor="gemini-model">Gemini image model</label>
          <input
            id="gemini-model"
            type="text"
            spellCheck={false}
            value={f.geminiModel}
            onChange={(e) => f.setGeminiModel(e.target.value)}
            placeholder={DEFAULT_GEMINI_MODEL}
          />
        </div>

        <button type="button" className="btn primary" style={{ width: '100%' }} onClick={f.closeSettings}>
          Done
        </button>
      </div>
    </div>
  );
}