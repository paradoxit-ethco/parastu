import { evaluatorAgent, studentAgent, teacherAgent } from './agents.js';

export async function runLearningCycle({ topic, context = '' }) {
  if (!topic?.trim()) throw new Error('A topic is required');
  const lesson = await teacherAgent(topic.trim(), context);
  const questions = await studentAgent(topic.trim(), lesson);
  return { topic: topic.trim(), lesson, questions, challenge: questions.split('\n').at(-1) || questions };
}

export async function evaluateLearningAnswer({ topic, answer, lesson, questions }) {
  if (!answer?.trim()) throw new Error('An answer is required');
  return evaluatorAgent(topic, answer.trim(), lesson || '', questions || '');
}
