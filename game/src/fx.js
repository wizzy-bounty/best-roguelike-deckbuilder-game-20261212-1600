// Atmosphere: drifting embers and snow on a canvas behind the game, and
// small synthesized sounds — no audio files, everything is generated.

export class Atmosphere {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.heat = 0;
    this.resize();
    for (let i = 0; i < 130; i++) this.particles.push(this.spawn(true));
    this.last = performance.now();
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
  }
  resize() {
    this.canvas.width = this.canvas.clientWidth || 1280;
    this.canvas.height = this.canvas.clientHeight || 720;
  }
  spawn(anywhere) {
    const ember = Math.random() < 0.35 + this.heat * 0.05;
    return {
      x: Math.random() * this.canvas.width,
      y: anywhere ? Math.random() * this.canvas.height : this.canvas.height + 6,
      r: ember ? 1 + Math.random() * 2.2 : 1 + Math.random() * 2.6,
      vy: ember ? -(14 + Math.random() * 34) : 10 + Math.random() * 26,
      vx: (Math.random() - 0.5) * 12,
      ember,
      phase: Math.random() * Math.PI * 2,
    };
  }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.phase += dt * 2;
      p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
      p.y += p.vy * dt;
      if (p.y < -8 || p.y > canvas.height + 8 || p.x < -8 || p.x > canvas.width + 8) {
        this.particles[i] = this.spawn(false);
        if (!this.particles[i].ember) this.particles[i].y = -6;
        continue;
      }
      if (p.ember) {
        const flicker = 0.55 + 0.45 * Math.sin(p.phase * 3.1);
        ctx.fillStyle = `rgba(255, ${140 + Math.floor(60 * flicker)}, 60, ${0.75 * flicker})`;
        ctx.shadowColor = 'rgba(255,120,40,0.9)';
        ctx.shadowBlur = 8;
      } else {
        ctx.fillStyle = 'rgba(210, 232, 255, 0.55)';
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(this.frame);
  }
}

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch (err) {
    // Sound is garnish; a silent game is still a game.
  }
}

export const sfx = {
  play(element) {
    if (element === 'ember') tone(220, 0.22, 'sawtooth', 0.05, 90);
    else if (element === 'frost') tone(880, 0.3, 'sine', 0.06, 1320);
    else if (element === 'bell') { tone(660, 0.7, 'sine', 0.09); tone(990, 0.5, 'sine', 0.05); }
    else tone(440, 0.15, 'triangle', 0.06);
  },
  hit() { tone(140, 0.16, 'square', 0.07, 60); },
  block() { tone(320, 0.14, 'triangle', 0.07, 210); },
  hurt() { tone(180, 0.3, 'sawtooth', 0.08, 70); },
  coin() { tone(1180, 0.12, 'sine', 0.06); setTimeout(() => tone(1560, 0.18, 'sine', 0.06), 70); },
  draw() { tone(520, 0.08, 'sine', 0.03, 700); },
  death() { tone(300, 0.6, 'triangle', 0.08, 50); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.08), i * 130)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'sine', 0.08), i * 180)); },
  click() { tone(700, 0.06, 'sine', 0.04); },
};
