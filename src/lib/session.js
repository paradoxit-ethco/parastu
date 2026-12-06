import { normalizeScoreLedger } from './scoring.js';

const STORAGE_KEY = 'parastu-learning-session-v1';
const THEME_KEY = 'parastu-appearance-v1';

export function loadSession() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      currentLesson: parsed.currentLesson ?? null,
      startedTopics: Array.isArray(parsed.startedTopics) ? parsed.startedTopics : [],
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      scoreLedger: normalizeScoreLedger(parsed.scoreLedger)
    };
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // The app remains usable in private browsing or when storage is unavailable.
  }
}

export function clearSavedSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Reset should still update the in-memory state if storage is unavailable.
  }
}

export function loadTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  if (theme !== 'light' && theme !== 'dark') return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // The theme toggle remains usable for the current page if storage is unavailable.
  }
}
