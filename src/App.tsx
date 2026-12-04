import { useState } from 'react';
import { OptimizeView } from './components/OptimizeView';
import { GenerateView } from './components/GenerateView';
import { LegalConsentModal } from './components/LegalConsentModal';
import { LegalExitScreen } from './components/LegalExitScreen';
import { SettingsModal } from './components/SettingsModal';
import { Icon } from './components/Icon';
import { WandSparklesIcon } from './components/WandSparklesIcon';
import { useForge } from './hooks/useForge';
import { hasAcceptedLegal } from './lib/legal';

function AppShell() {
  const f = useForge();

  return (
    <div className="app">
      <header className="bar">
        <h1>MCP Icon Forge</h1>
        <button
          type="button"
          className="barSettings"
          onClick={f.openSettings}
          aria-label="API keys and settings"
        >
          <Icon name="settings" size={20} />
        </button>
      </header>

      <main className="main">
        {f.tab === 'optimize' && <OptimizeView />}
        {f.tab === 'generate' && <GenerateView />}
      </main>

      <footer className="chrome">
        <nav className="nav" aria-label="Main">
          <button
            type="button"
            className={f.tab === 'optimize' ? 'on' : ''}
            onClick={() => f.setTab('optimize')}
            aria-current={f.tab === 'optimize' ? 'page' : undefined}
          >
            <Icon name="image" size={22} />
            <span className="navLabel">Optimize</span>
          </button>
          <button
            type="button"
            className={f.tab === 'generate' ? 'on' : ''}
            onClick={() => f.setTab('generate')}
            aria-current={f.tab === 'generate' ? 'page' : undefined}
          >
            <WandSparklesIcon size={22} />
            <span className="navLabel">Generate</span>
          </button>
        </nav>
      </footer>

      <SettingsModal />
    </div>
  );
}

type LegalGate = 'accepted' | 'consent' | 'exited';

export default function App() {
  const [legalGate, setLegalGate] = useState<LegalGate>(() =>
    hasAcceptedLegal() ? 'accepted' : 'consent',
  );

  if (legalGate === 'consent') {
    return (
      <LegalConsentModal
        onAccepted={() => setLegalGate('accepted')}
        onExit={() => setLegalGate('exited')}
      />
    );
  }

  if (legalGate === 'exited') {
    return <LegalExitScreen onReview={() => setLegalGate('consent')} />;
  }

  return <AppShell />;
}