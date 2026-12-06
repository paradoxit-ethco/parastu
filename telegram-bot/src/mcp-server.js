import readline from 'node:readline';
import { evaluateLearningAnswer, runLearningCycle } from './orchestrator.js';

const tools = [
  { name: 'teach_concept', description: 'Create a teacher explanation and critical student questions for a concept.', inputSchema: { type: 'object', properties: { topic: { type: 'string' }, context: { type: 'string' } }, required: ['topic'] } },
  { name: 'generate_questions', description: 'Generate critical questions about a lesson.', inputSchema: { type: 'object', properties: { topic: { type: 'string' }, lesson: { type: 'string' } }, required: ['topic', 'lesson'] } },
  { name: 'evaluate_answer', description: 'Evaluate a learner answer against a lesson and its critical questions.', inputSchema: { type: 'object', properties: { topic: { type: 'string' }, answer: { type: 'string' }, lesson: { type: 'string' }, questions: { type: 'string' } }, required: ['topic', 'answer'] } },
  { name: 'run_learning_cycle', description: 'Run the full teacher -> critical student learning cycle.', inputSchema: { type: 'object', properties: { topic: { type: 'string' }, context: { type: 'string' } }, required: ['topic'] } }
];

async function invoke(name, args = {}) {
  if (name === 'teach_concept' || name === 'run_learning_cycle') return runLearningCycle(args);
  if (name === 'generate_questions') {
    const cycle = await runLearningCycle({ topic: args.topic, context: args.lesson });
    return { topic: args.topic, questions: cycle.questions };
  }
  if (name === 'evaluate_answer') return { feedback: await evaluateLearningAnswer(args) };
  throw new Error(`Unknown tool: ${name}`);
}
function response(id, result, error) { return JSON.stringify({ jsonrpc: '2.0', id, ...(error ? { error: { code: -32603, message: error.message } } : { result }) }); }
const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', async line => {
  try {
    const req = JSON.parse(line); let result;
    if (req.method === 'initialize') result = { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'parastu-mcp', version: '1.0.0' } };
    else if (req.method === 'tools/list') result = { tools };
    else if (req.method === 'tools/call') { const output = await invoke(req.params?.name, req.params?.arguments); result = { content: [{ type: 'text', text: JSON.stringify(output, null, 2) }] }; }
    else if (req.method === 'notifications/initialized') return;
    else throw new Error(`Unsupported method: ${req.method}`);
    if (req.id !== undefined) console.log(response(req.id, result));
  } catch (error) { if (typeof req?.id !== 'undefined') console.log(response(req.id, null, error)); }
});
