import { defineConfig } from 'vite';
// `npm run dev` serves the client on :5173 and proxies /api to the Node server (`npm run dev:server`, :8795)
export default defineConfig({
  server: { proxy: { '/api': 'http://127.0.0.1:8795' } },
});
