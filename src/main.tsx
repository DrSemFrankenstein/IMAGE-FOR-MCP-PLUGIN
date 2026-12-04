import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ForgeProvider } from './hooks/useForge';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ForgeProvider>
      <App />
    </ForgeProvider>
  </StrictMode>,
);