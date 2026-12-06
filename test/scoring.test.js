import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAnswer, scorePracticeAnswer } from '../src/lib/learning.js';
import { awardBestScore, normalizeScoreLedger, totalPracticePoints } from '../src/lib/scoring.js';

test('practice scoring rewards a complete explanation and each reasoning signal up to 100', () => {
  assert.equal(scorePracticeAnswer('It grows over time.'), 40);
  const answer = 'For example, plants grow toward light because it helps them capture energy, but this assumption may not hold indoors.';
  assert.equal(scorePracticeAnswer(answer), 100);
  assert.equal(evaluateAnswer(answer).score, 100);
});

test('retrying a topic does not duplicate points and a new best adds only the difference', () => {
  const first = awardBestScore([], 'Why the Moon changes shape', 70);
  assert.equal(first.pointsAwarded, 70);
  assert.equal(totalPracticePoints(first.ledger), 70);

  const repeat = awardBestScore(first.ledger, '  WHY THE MOON changes shape ', 65);
  assert.equal(repeat.pointsAwarded, 0);
  assert.equal(repeat.bestScore, 70);
  assert.equal(totalPracticePoints(repeat.ledger), 70);

  const improved = awardBestScore(repeat.ledger, 'why the moon changes shape', 85);
  assert.equal(improved.pointsAwarded, 15);
  assert.equal(totalPracticePoints(improved.ledger), 85);
  assert.equal(improved.ledger.length, 1);
});

test('persisted score ledgers discard invalid entries and merge duplicate topics at the best score', () => {
  const ledger = normalizeScoreLedger([
    { topic: ' Trees ', score: 55 },
    { topic: 'trees', score: 80 },
    { topic: '', score: 90 },
    { topic: 'Clouds', score: 'bad' }
  ]);
  assert.deepEqual(ledger, [{ topic: 'Trees', score: 80 }]);
});
