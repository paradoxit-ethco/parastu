import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLesson, evaluateAnswer } from '../src/lib/learning.js';

test('known demo topic opens the full seeded lesson', () => {
  const lesson = makeLesson('Why the Moon changes shape');
  assert.equal(lesson.id, 'moon-phases');
  assert.equal(lesson.questions.length, 3);
  assert.match(lesson.challenge, /lamp-and-ball/i);
});

test('a custom topic gets a complete guided lesson without a provider key', () => {
  const lesson = makeLesson('How do trees share resources?');
  assert.equal(lesson.topic, 'How do trees share resources?');
  assert.equal(lesson.teacher.length, 3);
  assert.match(lesson.questions[0], /trees share resources/i);
});

test('blank input is not accepted as a topic', () => {
  assert.equal(makeLesson('   '), null);
});

test('short answers receive a concrete next step', () => {
  const feedback = evaluateAnswer('It grows over time.');
  assert.equal(feedback.title, 'A clear start');
  assert.match(feedback.nextStep, /example/i);
});

test('longer responses receive tailored feedback for examples and boundaries', () => {
  const feedback = evaluateAnswer('For example, the Moon stays round because the Sun lights half of it, but our view changes as it orbits Earth.');
  assert.equal(feedback.title, 'Good thinking in motion');
  assert.match(feedback.summary, /example/i);
  assert.match(feedback.nextStep, /one sentence/i);
});
