const MUTE_KEY = 'callmegame_muted_v1';

class SoundService {
  constructor() {
    this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    this.ctx = null;
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {}
    if (!this.muted) {
      this.play('click');
    }
    return this.muted;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(type = 'click') {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const presets = {
      click: { freq: 520, endFreq: 640, dur: 0.05, vol: 0.05, type: 'sine' },
      point: { freq: 660, endFreq: 880, dur: 0.09, vol: 0.07, type: 'triangle' },
      hit: { freq: 240, endFreq: 140, dur: 0.08, vol: 0.07, type: 'square' },
      gameover: { freq: 280, endFreq: 95, dur: 0.28, vol: 0.08, type: 'sawtooth' },
      win: { freq: 587, endFreq: 1046, dur: 0.22, vol: 0.07, type: 'triangle' }
    };

    const p = presets[type] || presets.click;
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, p.endFreq), now + p.dur);

    gain.gain.setValueAtTime(p.vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);

    osc.start(now);
    osc.stop(now + p.dur);
  }
}

export const soundService = new SoundService();
