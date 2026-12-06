const normalizeTopic = (topic) => String(topic ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();

export function normalizeScoreLedger(value) {
  if (!Array.isArray(value)) return [];
  const ledger = [];
  for (const item of value) {
    const topic = String(item?.topic ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
    const score = Number(item?.score);
    const key = normalizeTopic(topic);
    if (!key || !Number.isFinite(score)) continue;
    const boundedScore = Math.max(0, Math.min(100, Math.round(score)));
    const existing = ledger.find((entry) => normalizeTopic(entry.topic) === key);
    if (existing) existing.score = Math.max(existing.score, boundedScore);
    else ledger.push({ topic, score: boundedScore });
  }
  return ledger;
}

export function awardBestScore(ledger, topic, score) {
  const entries = normalizeScoreLedger(ledger);
  const cleanTopic = String(topic ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const key = normalizeTopic(cleanTopic);
  const existing = entries.find((entry) => normalizeTopic(entry.topic) === key);
  const previousBest = existing?.score ?? 0;
  const nextScore = Number.isFinite(Number(score))
    ? Math.max(0, Math.min(100, Math.round(Number(score))) )
    : 0;
  const bestScore = Math.max(previousBest, nextScore);
  if (!key || bestScore === previousBest) {
    return { ledger: entries, previousBest, bestScore: previousBest, pointsAwarded: 0 };
  }
  const updated = existing
    ? entries.map((entry) => normalizeTopic(entry.topic) === key ? { ...entry, score: bestScore } : entry)
    : [...entries, { topic: cleanTopic, score: bestScore }];
  return { ledger: updated, previousBest, bestScore, pointsAwarded: bestScore - previousBest };
}

export function totalPracticePoints(ledger) {
  return normalizeScoreLedger(ledger).reduce((total, entry) => total + entry.score, 0);
}
