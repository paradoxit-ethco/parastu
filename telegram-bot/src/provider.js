import { config } from './config.js';

const DEMO = !config.llmApiUrl || !config.llmApiKey || !config.llmModel;

function demoResponse(system, user) {
  if (system.includes('teacher')) {
    return `Demo teacher: Let us learn "${user}". Start with the definition, connect it to a familiar example, then explain why it matters. Try to restate the idea in your own words.`;
  }
  if (system.includes('critical student')) {
    return `Demo student questions for "${user}": What problem does it solve? What assumptions does it make? How is it different from a nearby idea? Give one example and one counterexample.`;
  }
  if (system.includes('evaluate')) {
    return `Demo feedback: Your answer is a useful starting point. Check the definition, name the key assumption, and add a concrete example. Next, explain the idea without using its technical term.`;
  }
  return `Demo learning cycle for "${user}": explain the concept, question its assumptions, answer one challenge, and summarize the key insight.`;
}

export function isDemoMode() { return DEMO; }

export async function complete({ system, user, temperature = 0.3 }) {
  if (DEMO) return demoResponse(system, user);
  const response = await fetch(config.llmApiUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${config.llmApiKey}` },
    body: JSON.stringify({ model: config.llmModel, temperature, messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ] })
  });
  if (!response.ok) throw new Error(`LLM provider returned HTTP ${response.status}`);
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('LLM provider returned no message content');
  return text;
}
