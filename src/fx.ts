/** Lightning canvas, screen flash, dust motes and synthesized thunder (no audio files). */
export class FX {
  private ctx: CanvasRenderingContext2D;
  private bolts: { pts: [number, number][][]; born: number; life: number }[] = [];
  private motes = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: 0.0002 + Math.random() * 0.0004, s: 0.5 + Math.random() * 1.5 }));
  private audio?: AudioContext;
  muted = localStorage.getItem('olmec.muted') === '1';

  constructor(private canvas: HTMLCanvasElement, private flashEl: HTMLElement) {
    this.ctx = canvas.getContext('2d')!;
    const fit = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
    fit(); addEventListener('resize', fit);
    requestAnimationFrame(this.frame);
  }

  private frame = (t: number) => {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,200,120,.35)';
    for (const m of this.motes) {
      m.y -= m.v * 16; if (m.y < 0) { m.y = 1; m.x = Math.random(); }
      ctx.beginPath(); ctx.arc(m.x * canvas.width, m.y * canvas.height, m.s, 0, 7); ctx.fill();
    }
    this.bolts = this.bolts.filter((b) => t - b.born < b.life);
    for (const b of this.bolts) {
      const a = 1 - (t - b.born) / b.life;
      for (const [w, col] of [[10, `rgba(120,160,255,${a * 0.25})`], [4, `rgba(190,215,255,${a * 0.6})`], [1.5, `rgba(255,255,255,${a})`]] as const) {
        ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const seg of b.pts) { ctx.beginPath(); seg.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
      }
    }
    requestAnimationFrame(this.frame);
  };

  private path(x: number, y: number, tx: number, ty: number, jitter: number): [number, number][] {
    const pts: [number, number][] = [[x, y]];
    const n = 14;
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      pts.push([x + (tx - x) * f + (Math.random() - 0.5) * jitter * (1 - f * 0.4), y + (ty - y) * f + (Math.random() - 0.5) * jitter * 0.3]);
    }
    return pts;
  }

  bolt(): void {
    const { width: w, height: h } = this.canvas;
    const sx = w * (0.1 + Math.random() * 0.8), tx = w * (0.3 + Math.random() * 0.4), ty = h * (0.3 + Math.random() * 0.3);
    const main = this.path(sx, 0, tx, ty, w * 0.08);
    const pts = [main];
    for (let i = 0; i < 3; i++) {
      const [bx, by] = main[3 + Math.floor(Math.random() * 8)];
      pts.push(this.path(bx, by, bx + (Math.random() - 0.5) * w * 0.25, by + h * 0.25, w * 0.04));
    }
    this.bolts.push({ pts, born: performance.now(), life: 260 + Math.random() * 200 });
    this.flash(0.35 + Math.random() * 0.4);
    this.crack();
  }

  flash(strength = 0.8): void {
    this.flashEl.animate([{ opacity: strength }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
  }

  // ---- audio ----
  private ac(): AudioContext | null {
    if (this.muted) return null;
    this.audio ??= new AudioContext();
    if (this.audio.state === 'suspended') void this.audio.resume();
    return this.audio;
  }
  private noise(ac: AudioContext, secs: number): AudioBufferSourceNode {
    const buf = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = buf; return s;
  }
  rumble(secs: number, level = 0.5): void {
    const ac = this.ac(); if (!ac) return;
    const src = this.noise(ac, secs), lp = ac.createBiquadFilter(), g = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 90;
    g.gain.setValueAtTime(0, ac.currentTime);
    g.gain.linearRampToValueAtTime(level, ac.currentTime + secs * 0.5);
    g.gain.linearRampToValueAtTime(0, ac.currentTime + secs);
    src.connect(lp).connect(g).connect(ac.destination); src.start();
  }
  crack(): void {
    const ac = this.ac(); if (!ac) return;
    const src = this.noise(ac, 1.4), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.frequency.setValueAtTime(2500, ac.currentTime); f.frequency.exponentialRampToValueAtTime(120, ac.currentTime + 1.2);
    g.gain.setValueAtTime(0.5, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.3);
    src.connect(f).connect(g).connect(ac.destination); src.start();
  }
  tone(freqs: number[], dur = 0.18, type: OscillatorType = 'triangle'): void {
    const ac = this.ac(); if (!ac) return;
    freqs.forEach((fr, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * dur;
      o.type = type; o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur * 1.7);
    });
  }
  setMuted(m: boolean): void { this.muted = m; localStorage.setItem('olmec.muted', m ? '1' : '0'); }
}
