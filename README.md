# Geebus — the Oracle of the Ancient Temple (sweet.geeb.us)

A stone idol (art: `public/geebus.jpg`) who tests you with Learned League-style trivia. Answer correctly to earn one *favor*; spend a favor on "Ask Geebus" for a Zoltar-style ritual (rumbling, lightning, flashing eyes) and a piece of advice.

- **Client:** Vite + TypeScript (`src/`). Eyes, mouth, lightning and thunder are overlays/synth on top of the artwork; eye/mouth positions are percentages in `src/style.css`.
- **Server:** plain Node (`server/`, bundled by esbuild to `dist-server/main.mjs`, port 8795). Answers never reach the browser: `/api/challenge` issues an HMAC-signed single-use token, `/api/answer` checks it and mints a signed, single-use favor token, `/api/advice` spends it. Set `OLMEC_SECRET` (in `/home/gee/olmec.env`) so tokens survive restarts.
- **Questions:** `data/questions/*.json`, each `{"category": "...", "questions": [[question, answer, ...accepted alternates]]}`. Ids are hashes of the question text. `npm test` validates the bank (no dupes, no answer inside the question) and the answer matcher. Advice lines: `data/advice.json`.

```
npm install
npm run dev:server   # API on :8795
npm run dev          # client on :5173, proxies /api
npm test
npm run build && npm start
```
