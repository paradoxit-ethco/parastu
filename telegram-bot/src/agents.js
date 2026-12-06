import { complete } from './provider.js';

export async function teacherAgent(topic, context = '') {
  return complete({
    system: 'You are the teacher agent. Explain accurately and accessibly. Define the concept, show an example, state assumptions, and connect it to prior knowledge. Do not pretend certainty.',
    user: `Topic: ${topic}
Recent context: ${context || 'none'}
Write a compact lesson with headings.`
  });
}

export async function studentAgent(topic, lesson) {
  return complete({
    system: 'You are the critical student agent. Read the lesson skeptically. Ask high-value questions about assumptions, edge cases, evidence, tradeoffs, prerequisites, and common misconceptions. End with one short challenge for the learner.',
    user: `Topic: ${topic}
Teacher lesson:
${lesson}`
  });
}

export async function evaluatorAgent(topic, answer, lesson, questions) {
  return complete({
    system: 'You are the evaluator agent. Give kind but rigorous feedback. Identify what is correct, what is missing or confused, and one concrete improvement exercise. Do not invent a score unless evidence supports it.',
    user: `Topic: ${topic}
Lesson:
${lesson}
Critical questions:
${questions}
Learner answer:
${answer}`
  });
}
