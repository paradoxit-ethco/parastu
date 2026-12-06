const STORAGE_KEY = 'parastu-learning-session-v1';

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
      history: Array.isArray(parsed.history) ? parsed.history : []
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
