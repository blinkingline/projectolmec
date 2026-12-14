import './style.css';
import { FX } from './fx';
import * as L from './lines';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $('stage'), speech = $('speech'), quiz = $('quiz') as HTMLFormElement;
const answer = $<HTMLInputElement>('answer'), submit = $('submit'), cat = $('cat');
const askBtn = $('ask'), chBtn = $('challenge'), favorsEl = $('favors'), mute = $('mute');
const fx = new FX($<HTMLCanvasElement>('fx'), $('flash'));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---- persistence: favors are signed tokens; seen ids avoid repeats ----
const load = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || '') as T; } catch { return d; } };
let boons: string[] = load('olmec.boons', []);
let seen: string[] = load('olmec.seen', []);
const expOf = (t: string) => Number(t.split('.')[2]);
const saveBoons = () => { boons = boons.filter((b) => expOf(b) > Date.now()); localStorage.setItem('olmec.boons', JSON.stringify(boons)); renderFavors(); };
function renderFavors() {
  favorsEl.textContent = boons.length ? `(${boons.length} favor${boons.length > 1 ? 's' : ''})` : '';
  askBtn.setAttribute('aria-disabled', String(!boons.length));
}

// ---- speech with a moving mouth ----
let speakId = 0;
async function say(text: string, opts: { cls?: string; speed?: number } = {}) {
  const id = ++speakId;
  speech.className = opts.cls || '';
  speech.textContent = '';
  const speed = opts.speed ?? 32;
  for (let i = 1; i <= text.length; i++) {
    if (id !== speakId) return;
    speech.textContent = text.slice(0, i);
    const ch = text[i - 1];
    stage.style.setProperty('--jaw', /[\s.,…!?]/.test(ch) ? '.2' : String(0.7 + Math.random() * 0.9));
    await sleep(/[.!?…]/.test(ch) ? speed * 6 : /,/.test(ch) ? speed * 3 : speed);
  }
  stage.style.setProperty('--jaw', '.15');
}
const hold = (cls: string, on: boolean) => stage.classList.toggle(cls, on);
async function mood(cls: 'blessed' | 'scolded', ms = 2200) { hold(cls, true); await sleep(ms); hold(cls, false); }

let busy = false;
function lock(b: boolean) { busy = b; chBtn.toggleAttribute('disabled', b); (askBtn as HTMLButtonElement).toggleAttribute('disabled', b); }

// ---- the challenge ----
let token = '';
async function challenge() {
  if (busy) return;
  lock(true); quiz.hidden = true;
  try {
    const r = await fetch(`/api/challenge?seen=${encodeURIComponent(seen.slice(-120).join(','))}`);
    if (!r.ok) throw new Error();
    const c = await r.json() as { token: string; id: string; category: string; question: string };
    token = c.token;
    seen.push(c.id); localStorage.setItem('olmec.seen', JSON.stringify(seen.slice(-400)));
    fx.rumble(1.2, 0.3);
    await say(L.pick(L.CHALLENGE_INTRO));
    await sleep(300);
    cat.textContent = c.category;
    await say(c.question);
    quiz.hidden = false; answer.value = ''; answer.focus();
  } catch {
    await say('The temple stirs, but nothing answers. Try again in a moment.');
    lock(false);
  }
}

quiz.addEventListener('submit', async (e) => {
  e.preventDefault();
  const guess = answer.value.trim();
  if (!guess || !token) return;
  submit.setAttribute('disabled', ''); answer.disabled = true;
  const t = token; token = '';
  try {
    const r = await fetch('/api/answer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: t, answer: guess }) });
    const res = await r.json() as { correct?: boolean; answer?: string; boon?: string; error?: string };
    quiz.hidden = true;
    if (res.error) await say(res.error);
    else if (res.correct) {
      boons.push(res.boon!); saveBoons();
      fx.tone([523, 659, 784, 1047]); fx.flash(0.25);
      void mood('blessed');
      await say(L.pick(L.PRAISE));
    } else {
      fx.tone([196, 147], 0.3, 'sawtooth'); hold('shaking', true); setTimeout(() => hold('shaking', false), 450);
      void mood('scolded');
      await say(`${L.pick(L.SCOLD)} The answer was: ${res.answer}.`);
    }
  } catch {
    quiz.hidden = true;
    await say('The connection to the temple was lost. Try again.');
  } finally {
    submit.removeAttribute('disabled'); answer.disabled = false; lock(false);
  }
});

// ---- asking for advice: the Zoltar ritual ----
async function ask() {
  if (busy) return;
  if (!boons.length) { await say(L.pick(L.NEED_FAVOR)); return; }
  lock(true); quiz.hidden = true;
  const boon = boons.shift()!; saveBoons();
  // Fetch in the background while the ritual plays.
  const pending: Promise<string | null> = fetch('/api/advice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ boon }) })
    .then(async (r) => (r.ok ? ((await r.json()) as { advice: string }).advice : null)).catch(() => null);

  await say(L.RITUAL[0]); await sleep(600);
  await say(L.RITUAL[1]); await sleep(900);
  hold('charging', true); fx.rumble(5, 0.35);
  await say(L.RITUAL[2]); await sleep(1500);
  await say(L.RITUAL[3], { speed: 40 });

  // Escalation: shaking, lightning, eye flashes, then a final flash
  hold('shaking', true); fx.rumble(5.5, 0.7);
  for (let i = 0; i < 9; i++) {
    fx.bolt();
    hold('flashing', true); await sleep(120); hold('flashing', false);
    await sleep(180 + Math.random() * 520 - i * 20);
  }
  fx.bolt(); fx.flash(1); hold('flashing', true);
  await sleep(500);
  hold('shaking', false); hold('flashing', false); hold('charging', false);
  stage.classList.add('flashing'); await sleep(250); stage.classList.remove('flashing');

  const advice = await pending;
  if (advice) {
    void mood('blessed', 4000);
    await say(advice, { cls: 'advice', speed: 45 });
  } else {
    boons.unshift(boon); saveBoons();
    await say(L.SILENT);
  }
  lock(false);
}

chBtn.addEventListener('click', challenge);
askBtn.addEventListener('click', ask);
mute.textContent = fx.muted ? '🔇' : '🔊';
mute.addEventListener('click', () => { fx.setMuted(!fx.muted); mute.textContent = fx.muted ? '🔇' : '🔊'; });

saveBoons();
void say(L.GREETING, { speed: 28 });
