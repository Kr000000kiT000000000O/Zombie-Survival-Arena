// Simple WebAudio SFX (no external files needed). Includes mute toggle.
export class AudioSystem {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.master = null;
  }

  _ensure() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.6;
  }

  // Short beep helper
  beep({ freq = 440, type = "sine", duration = 0.07, volume = 0.25 } = {}) {
    if (this.muted) return;
    this._ensure();
    if (this.ctx.state === "suspended") this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;

    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  shoot() { this.beep({ freq: 880, type: "square", duration: 0.05, volume: 0.18 }); }
  hit()   { this.beep({ freq: 220, type: "sawtooth", duration: 0.08, volume: 0.20 }); }
  level() { this.beep({ freq: 660, type: "triangle", duration: 0.12, volume: 0.18 }); }
  click() { this.beep({ freq: 520, type: "sine", duration: 0.04, volume: 0.10 }); }
}
