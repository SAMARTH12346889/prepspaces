import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

try {
  const rootElement = document.getElementById('root');
  if (rootElement) {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  }
} catch (err) {
  console.error('[PrepSpaces Bootstrap Error]:', err);
}

// Idle-deferred, zero-PII real-user performance monitor
if (typeof window !== 'undefined') {
  const startMonitor = () => import('./utils/perfMonitor').then((m) => m.initPerfMonitor()).catch(() => {});
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(startMonitor, { timeout: 3000 });
  } else {
    window.setTimeout(startMonitor, 1500);
  }
}
