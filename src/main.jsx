import React    from 'react';
import ReactDOM  from 'react-dom/client';
import App       from './App';
import { runMigrations } from './storage/localStorage';
import './index.css';

// Clear stale seed data from older schema versions before mounting
runMigrations();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
