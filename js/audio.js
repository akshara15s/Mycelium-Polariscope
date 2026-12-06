/**
 * Lightweight Web Audio API synthesizer for Mycelium Polariscope.
 * Generates soft crystalline and bioluminescent sound cues without external assets.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => { });
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.14, gain = 0.08 }) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playRotate() {
    this.playTone({ freq: 520, endFreq: 660, type: "triangle", duration: 0.08, gain: 0.055 });
  }

  playRebound() {
    this.playTone({ freq: 720, endFreq: 880, type: "sine", duration: 0.07, gain: 0.035 });
  }

  playBridgeIgnite() {
    this.playTone({ freq: 392, endFreq: 587.33, type: "sine", duration: 0.28, gain: 0.09 });
    setTimeout(() => {
      this.playTone({ freq: 783.99, endFreq: 987.77, type: "triangle", duration: 0.25, gain: 0.05 });
    }, 60);
  }

  playPortalUnlock() {
    this.playTone({ freq: 587.33, endFreq: 880, type: "sine", duration: 0.32, gain: 0.075 });
  }

  playHazardHit() {
    this.playTone({ freq: 190, endFreq: 72, type: "sawtooth", duration: 0.26, gain: 0.09 });
  }

  playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone({ freq: n, type: "triangle", duration: 0.32, gain: 0.08 });
      }, idx * 85);
    });
  }

  playLevelLose() {
    const notes = [261.63, 220.0, 174.61];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone({ freq: n, type: "sine", duration: 0.28, gain: 0.08 });
      }, idx * 110);
    });
  }
}
