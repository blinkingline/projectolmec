import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadBank, type Q } from './bank';
import { isCorrect } from './match';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 8795;
const SECRET = process.env.OLMEC_SECRET || crypto.randomBytes(32).toString('hex');

const BANK: Q[] = loadBank(path.join(ROOT, 'data/questions'));
const BY_ID = new Map(BANK.map((q) => [q.id, q]));
const ADVICE: string[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/advice.json'), 'utf8'));

const CHALLENGE_TTL = 15 * 60_000;
const BOON_TTL = 7 * 24 * 3600_000;

// ---- signed, single-use tokens (answers never leave the server) ----
const sign = (s: string) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url').slice(0, 22);
function mint(kind: 'c' | 'b', payload: string, ttl: number): string {
  const body = `${kind}.${payload}.${Date.now() + ttl}`;
  return `${body}.${sign(body)}`;
}
function open(token: unknown, kind: 'c' | 'b'): { payload: string; exp: number } | null {
  if (typeof token !== 'string' || token.length > 200) return null;
  const p = token.split('.');
  if (p.length !== 4 || p[0] !== kind) return null;
  const body = p.slice(0, 3).join('.');
  const want = Buffer.from(sign(body));
  const got = Buffer.from(p[3]);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  const exp = Number(p[2]);
  if (!(exp > Date.now())) return null;
  return { payload: p[1], exp };
}
const used = new Map<string, number>();
function consume(token: string, exp: number): boolean {
  if (used.has(token)) return false;
  used.set(token, exp);
  return true;
}
setInterval(() => { const now = Date.now(); for (const [t, e] of used) if (e < now) used.delete(t); }, 600_000).unref();

// ---- tiny per-IP rate limit ----
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { n: 1, reset: now + 60_000 }); return false; }
  return ++h.n > 120;
}
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (h.reset < now) hits.delete(k); }, 300_000).unref();

// ---- helpers ----
const json = (res: http.ServerResponse, code: number, body: unknown) => {
  res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};
function readJson(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => { size += c.length; if (size > 4096) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
const pick = <T,>(a: T[]): T => a[crypto.randomInt(a.length)];

async function api(req: http.IncomingMessage, res: http.ServerResponse, url: URL) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'GET /api/challenge') {
    const seen = new Set((url.searchParams.get('seen') || '').split(',').slice(0, 300));
    let pool = BANK.filter((q) => !seen.has(q.id));
    if (!pool.length) pool = BANK;
    const q = pick(pool);
    return json(res, 200, { token: mint('c', q.id, CHALLENGE_TTL), id: q.id, category: q.cat, question: q.q });
  }

  if (route === 'POST /api/answer') {
    const body = await readJson(req);
    const t = open(body.token, 'c');
    const guess = typeof body.answer === 'string' ? body.answer.slice(0, 200) : '';
    if (!t || !consume(body.token as string, t.exp)) return json(res, 400, { error: 'The challenge has faded. Face Geebus again for another.' });
    const q = BY_ID.get(t.payload);
    if (!q) return json(res, 400, { error: 'Unknown question.' });
    const correct = isCorrect(guess, q.a);
    return json(res, 200, { correct, answer: q.a[0], boon: correct ? mint('b', crypto.randomBytes(12).toString('base64url'), BOON_TTL) : undefined });
  }

  if (route === 'POST /api/advice') {
    const body = await readJson(req);
    const t = open(body.boon, 'b');
    if (!t || !consume(body.boon as string, t.exp)) return json(res, 403, { error: 'You have not earned this.' });
    return json(res, 200, { advice: pick(ADVICE) });
  }

  return json(res, 404, { error: 'not found' });
}

// ---- static files ----
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.map': 'application/json',
};
function serveStatic(res: http.ServerResponse, pathname: string) {
  let file = path.normalize(path.join(DIST, decodeURIComponent(pathname)));
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404).end('Run `npm run build` first.'); return; }
  const immutable = file.includes(`${path.sep}assets${path.sep}`);
  res.writeHead(200, {
    'content-type': TYPES[path.extname(file)] || 'application/octet-stream',
    'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    'x-content-type-options': 'nosniff',
  });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200).end('ok'); return; }
  if (url.pathname.startsWith('/api/')) {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    if (limited(ip)) return json(res, 429, { error: 'Slow down, mortal.' });
    api(req, res, url).catch(() => json(res, 400, { error: 'bad request' }));
  } else {
    serveStatic(res, url.pathname);
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Olmec listening on :${PORT} with ${BANK.length} questions`));
