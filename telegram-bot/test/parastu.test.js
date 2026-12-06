import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../src/telegram.js';
import { isDemoMode } from '../src/provider.js';
import { runLearningCycle } from '../src/orchestrator.js';

test('parses Telegram commands and arguments', () => {
  assert.deepEqual(parseCommand('/teach photosynthesis'), { command: 'teach', args: 'photosynthesis' });
  assert.deepEqual(parseCommand('/help@parastu_bot'), { command: 'help', args: '' });
  assert.equal(parseCommand('hello'), null);
});

test('uses the safe local provider when no LLM settings exist', () => { assert.equal(isDemoMode(), true); });

test('orchestrates a complete learning cycle in demo mode', async () => {
  const cycle = await runLearningCycle({ topic: 'systems thinking' });
  assert.equal(cycle.topic, 'systems thinking');
  assert.match(cycle.lesson, /systems thinking/i);
  assert.match(cycle.questions, /questions|assumptions|example/i);
  assert.ok(cycle.challenge);
});
