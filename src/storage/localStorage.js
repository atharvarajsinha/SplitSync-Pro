/**
 * LocalStorage service — typed get/set/remove with JSON serialization
 */
import { LS_KEYS, DEFAULT_SETTINGS } from '../constants';

// ── Schema version — bump this to force a data migration ──────────────────
const SCHEMA_VERSION = 2;
const VERSION_KEY    = 'splitsync_schema_version';

/**
 * Run once on app start. If the stored schema version is older than
 * SCHEMA_VERSION, clear all data so stale seed records don't persist.
 */
export function runMigrations() {
  const stored = parseInt(localStorage.getItem(VERSION_KEY) || '0', 10);
  if (stored < SCHEMA_VERSION) {
    // Wipe everything and start fresh
    Object.values(LS_KEYS).forEach(k => localStorage.removeItem(k));
    localStorage.setItem(VERSION_KEY, String(SCHEMA_VERSION));
  }
}

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  clear() {
    Object.values(LS_KEYS).forEach(k => localStorage.removeItem(k));
  },
};

/** Load all persisted app data, or return defaults */
export function loadAppData() {
  return {
    trips:     storage.get(LS_KEYS.TRIPS,     []),
    members:   storage.get(LS_KEYS.MEMBERS,   []),
    expenses:  storage.get(LS_KEYS.EXPENSES,  []),
    settings:  storage.get(LS_KEYS.SETTINGS,  DEFAULT_SETTINGS),
    theme:     storage.get(LS_KEYS.THEME,     'light'),
    recent:    storage.get(LS_KEYS.RECENT,    []),
    favorites: storage.get(LS_KEYS.FAVORITES, []),
    activity:  storage.get(LS_KEYS.ACTIVITY,  []),
  };
}

/** Persist a named slice */
export function saveSlice(key, value) {
  storage.set(key, value);
}
