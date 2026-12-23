import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/tokens.css';
import '../styles/base.css';
import { startSync } from '../data/sync';
import { App } from './App';

// Ask the browser not to clear the saved records when storage runs low.
void navigator.storage?.persist?.();

startSync();

// Only in the published app: during development it would keep showing old files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((error: unknown) => console.warn('No offline start', error));
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root');
createRoot(root).render(<StrictMode><App /></StrictMode>);
