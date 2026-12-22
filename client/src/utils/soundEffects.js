// Tactile Web Audio synthesizer for LIA's architectural UI
// Generates crisp, subtle instrument-grade feedback without external audio files.

const STORAGE_KEY = 'lia-sound-enabled';

class SoundFX {
  constructor() {
    let saved = true;
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw !== null) saved = raw === 'true';
      }
    } catch {
      // ignore storage access issues
    }
    this.enabled = saved;
    this.audioCtx = null;
    this.listeners = new Set();
    this.lastTickAt = 0;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, String(this.enabled));
      }
    } catch {
      // ignore
    }
    this.listeners.forEach((fn) => fn(this.enabled));
    if (this.enabled) {
      this.playToggle(true);
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  ensureCtx() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  // Crisp mechanical keycap / detent click
  playClick() {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.028);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.032);
    } catch {
      // ignore audio errors
    }
  }

  // Ultra-subtle drafting ruler / slider detent tick (throttled for scrubbing)
  playTick() {
    try {
      const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (perfNow - this.lastTickAt < 38) return;
      this.lastTickAt = perfNow;

      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.012);
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.016);
    } catch {
      // ignore
    }
  }

  // Soft magnetic snap thud when dropping a movable diagram node
  playDrop() {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.055);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.062);
    } catch {
      // ignore
    }
  }

  // Two-note harmonic pluck when sending / routing a pulse
  playConnect() {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.035, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.15);
      });
    } catch {
      // ignore
    }
  }

  // Warm settled chord (C5 - E5 - G5)
  playSuccess() {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.032, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.045 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.24);
      });
    } catch {
      // ignore
    }
  }

  // Subtle toggle switch feedback
  playToggle(on = true) {
    try {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(on ? 420 : 560, now);
      osc.frequency.exponentialRampToValueAtTime(on ? 620 : 340, now + 0.035);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
    } catch {
      // ignore
    }
  }
}

export const soundFX = new SoundFX();
