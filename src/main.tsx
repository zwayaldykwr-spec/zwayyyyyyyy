import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// Silently register runtime cache Service Worker after first paint for instant repeat & slow-network visits
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silently ignore in restricted preview contexts
      });
    },
    { once: true }
  );
}
