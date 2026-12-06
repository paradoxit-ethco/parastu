import { config } from './config.js';

const sessions = new Map();
export function getSession(chatId) {
  if (!sessions.has(chatId)) sessions.set(chatId, { history: [], active: null });
  return sessions.get(chatId);
}
export function clearSession(chatId) { sessions.delete(chatId); }
export function addHistory(chatId, role, content) {
  const session = getSession(chatId);
  session.history.push({ role, content, at: new Date().toISOString() });
  session.history = session.history.slice(-config.maxContextMessages);
}
export function historyText(chatId) {
  return getSession(chatId).history.map(item => `${item.role}: ${item.content}`).join('\n');
}
