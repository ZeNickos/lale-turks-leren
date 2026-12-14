import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Self-heal guard: if iOS PWA ever boots with a missing stylesheet (unstyled white page),
// reload cleanly once so the latest CSS is applied automatically!
window.addEventListener('load', () => {
  try {
    const creamVar = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-cream')
      .trim();
    const healKey = 'dodo_css_heal_attempted';
    if (!creamVar && !sessionStorage.getItem(healKey)) {
      sessionStorage.setItem(healKey, '1');
      window.location.reload();
    } else if (creamVar) {
      sessionStorage.removeItem(healKey);
    }
  } catch {
    // ignore
  }
});

// Register Service Worker with relative path for GitHub Pages & auto-refresh on updates
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        // Proactively check for new Service Worker versions
        reg.update().catch(() => {});
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              // New version activated via skipWaiting()
              window.location.reload();
            }
          });
        });
      })
      .catch(() => {
        // Ignore SW errors in unsupported environments
      });
  });
}
