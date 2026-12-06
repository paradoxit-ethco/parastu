import { demoLessons } from '../data/demoLessons.js';

export function makeLesson(rawTopic) {
  const topic = String(rawTopic ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!topic) return null;

  const normalized = topic.toLocaleLowerCase();
  const seeded = demoLessons.find((lesson) =>
    lesson.topic.toLocaleLowerCase() === normalized ||
    lesson.id.toLocaleLowerCase() === normalized
  );
  if (seeded) return { ...seeded, isDemo: true };

  return {
    id: `custom-${Date.now()}`,
    topic,
    category: 'YOUR TOPIC',
    duration: '3 min',
    level: 'Guided practice',
    intro: 'Build a useful first model',
    teacher: [
      `Begin with a simple definition: ${topic} is an idea or process worth understanding by noticing what it describes, what conditions it assumes, and what it helps us predict.`,
      'Make the idea concrete with a familiar example. Name what the example helps you see, then notice what it leaves out. A clear explanation is useful when it captures the important pattern without pretending to cover every case.',
      'To check your understanding, explain the idea in one sentence, connect it to an example, and name one question or edge case you would investigate next.'
    ],
    questions: [
      `What problem does “${topic}” help explain or solve?`,
      'Which assumption would most change your explanation?',
      'Can you give a concrete example and a case where it might not apply?'
    ],
    challenge: `Explain “${topic}” to a curious friend using one concrete example and one limitation.`,
    isDemo: true
  };
}

export function scorePracticeAnswer(rawAnswer) {
  const answer = String(rawAnswer ?? '').trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const includesExample = /\b(example|for instance|such as|imagine|like)\b/i.test(answer);
  const mentionsReasoning = /\b(because|therefore|so that|which means|since)\b/i.test(answer);
  const mentionsBoundary = /\b(but|however|except|unless|limit|assumption|edge case|might not)\b/i.test(answer);
  return 40 + (words.length >= 8 ? 15 : 0) + (includesExample ? 15 : 0) + (mentionsReasoning ? 15 : 0) + (mentionsBoundary ? 15 : 0);
}

export function evaluateAnswer(rawAnswer) {
  const answer = String(rawAnswer ?? '').trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const includesExample = /\b(example|for instance|such as|imagine|like)\b/i.test(answer);
  const mentionsReasoning = /\b(because|therefore|so that|which means|since)\b/i.test(answer);
  const mentionsBoundary = /\b(but|however|except|unless|limit|assumption|edge case|might not)\b/i.test(answer);
  const score = scorePracticeAnswer(answer);

  if (words.length < 8) {
    return {
      title: 'A clear start',
      summary: 'You have the seed of an explanation. Give the idea a little more room so someone else can follow your reasoning.',
      nextStep: 'Add one concrete example, then say why it supports your explanation.',
      score
    };
  }

  const strengths = [];
  if (includesExample) strengths.push('You grounded the idea in an example.');
  if (mentionsReasoning) strengths.push('You made the reasoning visible.');
  if (mentionsBoundary) strengths.push('You noticed that assumptions or limits matter.');

  return {
    title: strengths.length ? 'Good thinking in motion' : 'A thoughtful first pass',
    summary: strengths.length
      ? `${strengths.join(' ')} Your explanation is developing beyond a definition.`
      : 'You have started to put the concept into your own words. That is the right first move for checking understanding.',
    nextStep: includesExample && mentionsBoundary
      ? 'Try compressing your answer into one sentence, then add the one exception that matters most.'
      : 'Strengthen this by adding a concrete example and naming one assumption or edge case.',
    score
  };
}
