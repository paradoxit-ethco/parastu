import test from 'node:test';
import assert from 'node:assert/strict';
import { clearSavedSession, loadSession, loadTheme, saveSession, saveTheme } from '../src/lib/session.js';

function withFakeWindow(run) {
  const original = globalThis.window;
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.has(key) ? values.get(key) : null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key)
    },
    matchMedia: () => ({ matches: false })
  };
  try {
    return run(values);
  } finally {
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
}

test('older saved sessions load with an empty score ledger', () => withFakeWindow((values) => {
  values.set('parastu-learning-session-v1', JSON.stringify({
    currentLesson: null,
    startedTopics: ['Trees'],
    completedTopics: [],
    history: []
  }));
  assert.deepEqual(loadSession().scoreLedger, []);
}));

test('theme preference is stored separately from learning data', () => withFakeWindow((values) => {
  saveTheme('dark');
  assert.equal(loadTheme(), 'dark');
  saveSession({ currentLesson: null, startedTopics: [], completedTopics: [], history: [], scoreLedger: [] });
  assert.equal(JSON.parse(values.get('parastu-learning-session-v1')).scoreLedger.length, 0);
  assert.equal(values.get('parastu-appearance-v1'), 'dark');
}));

test('signing out removes the saved learning session without removing the theme', () => withFakeWindow((values) => {
  saveTheme('light');
  saveSession({ currentLesson: { topic: 'Trees' }, startedTopics: ['Trees'], completedTopics: [], history: [], scoreLedger: [{ topic: 'Trees', score: 55 }] });
  clearSavedSession();
  assert.equal(loadSession(), null);
  assert.equal(values.get('parastu-appearance-v1'), 'light');
}));
