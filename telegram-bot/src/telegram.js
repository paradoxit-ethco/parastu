import { config } from './config.js';
import { addHistory, clearSession, getSession, historyText } from './session.js';
import { evaluateLearningAnswer, runLearningCycle } from './orchestrator.js';
import { isDemoMode } from './provider.js';

const api = (method, body) => fetch(`https://api.telegram.org/bot${config.telegramToken}/${method}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
}).then(async r => { const data = await r.json(); if (!data.ok) throw new Error(data.description || 'Telegram API error'); return data.result; });

export function parseCommand(text) {
  const match = text?.match(/^\/([a-z_]+)(?:@\w+)?(?:\s+([\s\S]*))?$/i);
  return match ? { command: match[1].toLowerCase(), args: (match[2] || '').trim() } : null;
}

const help = `Parastu helps you learn by acting as both teacher and student.

Send any topic to start a lesson.
/teach <topic> — start a lesson
/answer <your answer> — answer the last challenge
/status — show the current lesson
/reset — clear this chat
/help — show help`;

async function send(chatId, text) { return api('sendMessage', { chat_id: chatId, text, disable_web_page_preview: true }); }

export async function handleMessage(message) {
  const chatId = message.chat?.id;
  const text = message.text?.trim();
  if (!chatId || !text) return;
  const command = parseCommand(text);
  if (command?.command === 'start' || command?.command === 'help') return send(chatId, help);
  if (command?.command === 'reset') { clearSession(chatId); return send(chatId, 'Session reset. Send a concept or question when ready.'); }
  if (command?.command === 'status') {
    const active = getSession(chatId).active;
    return send(chatId, active ? `Current topic: ${active.topic}

Challenge:
${active.challenge}` : 'No active lesson. Send a topic to begin.');
  }
  if (command?.command === 'answer') {
    const active = getSession(chatId).active;
    if (!active) return send(chatId, 'There is no active challenge yet. Send a topic first.');
    const answer = command.args;
    if (!answer) return send(chatId, 'Usage: /answer <your answer to the challenge>');
    await send(chatId, 'The evaluator is reviewing your answer…');
    const feedback = await evaluateLearningAnswer({ ...active, answer });
    addHistory(chatId, 'learner', answer); addHistory(chatId, 'evaluator', feedback);
    return send(chatId, `FEEDBACK

${feedback}`);
  }
  const topic = command?.command === 'teach' ? command.args : text;
  if (!topic) return send(chatId, 'Usage: /teach <topic>');
  await send(chatId, `Building a lesson on “${topic}”…`);
  try {
    const cycle = await runLearningCycle({ topic, context: historyText(chatId) });
    getSession(chatId).active = cycle;
    addHistory(chatId, 'teacher', cycle.lesson); addHistory(chatId, 'student', cycle.questions);
    const mode = isDemoMode() ? '\n\n[Demo mode: add LLM_API_URL, LLM_API_KEY, and LLM_MODEL for live AI.]' : '';
    return send(chatId, `TEACHER

${cycle.lesson}

STUDENT: critical questions

${cycle.questions}

Reply with /answer followed by your answer to the challenge.${mode}`);
  } catch (error) {
    return send(chatId, `I could not complete that lesson: ${error.message}`);
  }
}

export async function startTelegramBot() {
  if (!config.telegramToken) throw new Error('TELEGRAM_BOT_TOKEN is missing. Copy .env.example to .env and add it.');
  let offset = 0;
  console.log(`Parastu Telegram bot started (${isDemoMode() ? 'demo' : 'LLM'} mode).`);
  while (true) {
    try {
      const updates = await api('getUpdates', { offset, timeout: config.pollTimeout, allowed_updates: ['message'] });
      for (const update of updates) { offset = update.update_id + 1; await handleMessage(update.message); }
    } catch (error) { console.error(error.message); await new Promise(r => setTimeout(r, 3000)); }
  }
}
