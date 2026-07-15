import React    from 'react';
import ReactDOM  from 'react-dom/client';
import App       from './App';
import { runMigrations } from './storage/localStorage';
import { registerSW } from 'virtual:pwa-register';
import './index.css';

// Clear stale seed data from older schema versions before mounting
runMigrations();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Register the service worker. All app data already lives in localStorage,
// so once the app shell is cached it works fully offline / with no signal.
registerSW({
  immediate: true,
});
