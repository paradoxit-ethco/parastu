# Parastu

Parastu is an interactive Telegram learning bot that makes the learner practice both sides of learning:

1. **Teacher** explains a concept clearly and gives examples.
2. **Student** asks critical questions, identifies prerequisites, and proposes a short challenge.
3. **Learner** answers the challenge, then receives feedback and a next step.

The three roles are orchestrated by `src/orchestrator.js`. The LLM provider is intentionally a placeholder: set `LLM_API_URL`, `LLM_API_KEY`, and `LLM_MODEL` in `.env` to connect any OpenAI-compatible chat-completions provider. Without those values, Parastu runs in demo mode with deterministic responses, so the bot can be developed and tested without exposing a key.

## Features

- Telegram long-polling bot with `/start`, `/help`, `/teach`, `/answer`, `/reset`, and `/status`.
- Natural-language messages start a teacher-student learning cycle.
- Per-chat memory with a bounded context window.
- Agent orchestration: teacher -> student critic -> learner challenge -> feedback.
- MCP server exposing `teach_concept`, `generate_questions`, `evaluate_answer`, and `run_learning_cycle`.
- No vendor lock-in: the provider adapter speaks the common OpenAI-compatible API shape.
- Tests for command parsing, fallback behavior, and the orchestration contract.

## Quick start

```bash
cp .env.example .env
# Put your Telegram bot token in .env
npm test
npm start
```

Create a Telegram bot with BotFather, copy its token into `.env`, and run the bot. If no LLM settings are provided, use it in demo mode. For a real AI teacher, fill in the LLM settings.

## MCP usage

Run the stdio MCP server:

```bash
npm run mcp
```

The MCP server is designed to be registered by an MCP-compatible host. It accepts JSON-RPC messages over stdin and emits JSON-RPC responses over stdout. The tools are safe wrappers around the same orchestration layer used by Telegram.

## Architecture

```text
Telegram update
      |
      v
Telegram adapter -> Session store -> Learning orchestrator
                                      |       |       |
                                  Teacher  Student  Evaluator
                                      \       |       /
                                       Provider adapter
                                             |
                               OpenAI-compatible LLM placeholder

MCP host -> MCP stdio server -> Learning orchestrator
```

## Production notes

- Use a process manager or container restart policy for the polling process.
- Move the in-memory session store to Redis/Postgres for multiple replicas.
- Set an allowlist/rate limit before exposing the bot publicly.
- Do not commit `.env` or credentials.
