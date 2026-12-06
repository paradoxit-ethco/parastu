# Parastu — Learn it twice

Parastu is a small learning studio adapted from [ethcocoder/parastu](https://github.com/ethcocoder/parastu), the MIT-licensed Telegram teacher–student learning bot. This repository preserves the original bot and its tests under [`telegram-bot/`](telegram-bot/), and adds a responsive browser-based version of the same learning cycle.

## The learning loop

A lesson has three voices. The **teacher** gives a clear explanation and example. The **student** asks critical questions and proposes a short challenge. The **learner** writes an answer and gets practical feedback. Start from one of the seeded science, technology, or money lessons, or type a topic of your own.

The web app runs in deterministic demo mode without Telegram credentials or an LLM API key. Topic, answer, progress, and best practice scores are stored locally in the browser. A written answer starts at 40 points, then earns 15 points each for a developed explanation (at least eight words), a concrete example, visible reasoning, and a limitation or assumption, up to 100. Only the best score for each topic contributes to the total, so retries cannot duplicate points; a new personal best adds only the difference. The progress page shows the accumulated points.

No account is required, and demo answers are not sent to a server. The light/dark preference is saved separately from practice data. **Reset** clears the learning session; **Sign out** asks for confirmation, clears this browser’s saved answers, history, and scores, and returns to the empty guest workspace while preserving the appearance preference. This is a local demo control, not real or secure account authentication.

## Run the web app

```sh
pnpm install
pnpm dev
```

Create a production build with:

```sh
pnpm build
```

Run the web-app checks with `pnpm test`. The main app is a Vite + React single-page site; its production output is `dist/`.

## Original Telegram bot

The bot implementation, its tests, setup guide, and `.env.example` remain in `telegram-bot/`. To use the original bot, follow [`telegram-bot/README.md`](telegram-bot/README.md), configure a Telegram bot token, then run `npm test` and `npm start` from `telegram-bot/`. Keep credentials in a local `.env` file; never commit them.

## Attribution and license

The source bot was created by the Parastu contributors and is distributed under the MIT License; its original copyright and permission notice are retained in [`LICENSE`](LICENSE). The web adaptation is included under the same MIT license.
