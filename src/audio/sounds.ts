/**
 * UI sound engine. All default sounds are synthesized with Web Audio (original, no samples),
 * in the soft-click / airy-whoosh / glassy-chime style of the 360 era.
 * Theme packs can override any sound with an audio file (see setOverride).
 */
import type { SoundName } from '../../shared/soundPack';
export type { SoundName };

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private overrides = new Map<SoundName, AudioBuffer>();
  private lastMove = 0;
  volume = 0.7;
  enabled = true;
  /** When false, the built-in synthesized sounds are used even if a pack is loaded. */
  usePack = true;
  packSource: string | null = null;

  private ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      // Gentle compression keeps layered sounds from clipping.
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      this.master.connect(comp).connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1.5;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  }

  async setOverride(name: SoundName, data: ArrayBuffer) {
    const ctx = this.ensure();
    this.overrides.set(name, await ctx.decodeAudioData(data));
  }

  /** Loads a sound pack from disk via the main process (Electron only). */
  async loadPack() {
    const pack = await window.blades?.loadSoundPack();
    if (!pack) return null;
    this.overrides.clear();
    for (const s of pack.sounds) {
      try {
        const copy = s.data.slice().buffer as ArrayBuffer;
        await this.setOverride(s.name, copy);
      } catch {
        console.warn('Could not decode sound', s.file);
      }
    }
    this.packSource = pack.source;
    console.info(`Sound pack: ${this.overrides.size}/${pack.sounds.length} sounds from ${pack.source}`);
    return pack;
  }

  /** Called for every UI sound event, even when sounds are muted (used for haptics). */
  onPlay: ((name: SoundName) => void) | null = null;

  play(name: SoundName) {
    this.onPlay?.(name);
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensure();
    const out = this.master!;
    const t = ctx.currentTime + 0.005;
    const custom = this.usePack ? this.overrides.get(name) : undefined;
    if (custom) {
      const src = ctx.createBufferSource();
      src.buffer = custom;
      src.connect(out);
      src.start(t);
      return;
    }
    switch (name) {
      case 'move': {
        // Rate-limit so fast scrolling stays pleasant.
        if (performance.now() - this.lastMove < 35) return;
        this.lastMove = performance.now();
        this.tone(1650, t, 0.045, 0.16, 'sine', 2100);
        this.click(t, 0.02, 0.06, 5200);
        break;
      }
      case 'select':
        this.tone(880, t, 0.09, 0.22, 'triangle');
        this.tone(1320, t + 0.055, 0.14, 0.2, 'sine');
        this.click(t, 0.025, 0.08, 4000);
        break;
      case 'back':
        this.tone(990, t, 0.08, 0.18, 'triangle');
        this.tone(660, t + 0.05, 0.12, 0.18, 'sine');
        break;
      case 'key':
      case 'toggle':
        this.tone(1200, t, 0.05, 0.16, 'square', 1200);
        break;
      case 'blade':
        this.whoosh(t, 0.32, 600, 3200, 0.5);
        this.tone(520, t + 0.02, 0.18, 0.07, 'sine', 760);
        break;
      case 'guideOpen':
        this.whoosh(t, 0.28, 900, 4200, 0.4);
        this.chord([784, 1175, 1568], t + 0.08, 0.5, 0.09);
        break;
      case 'guideClose':
        this.whoosh(t, 0.24, 3600, 700, 0.35);
        this.tone(1175, t + 0.03, 0.14, 0.08, 'sine', 784);
        break;
      case 'signIn':
        this.chord([523, 659, 784, 1047], t, 1.4, 0.1, 0.07);
        this.chord([1568, 2093], t + 0.32, 1.2, 0.05);
        break;
      case 'notify':
        this.tone(1318, t, 0.5, 0.16, 'sine');
        this.tone(1976, t + 0.11, 0.7, 0.13, 'sine');
        this.whoosh(t, 0.2, 2500, 6000, 0.12);
        break;
      case 'launch':
        this.whoosh(t, 0.9, 300, 4800, 0.4);
        this.chord([392, 587, 784], t + 0.15, 1.2, 0.09, 0.05);
        break;
      case 'inactive':
        this.tone(330, t, 0.06, 0.14, 'triangle', 300);
        break;
      case 'error':
        this.tone(220, t, 0.09, 0.2, 'square', 200);
        this.tone(200, t + 0.12, 0.12, 0.2, 'square', 170);
        break;
      case 'boot':
        this.whoosh(t, 1.6, 200, 5000, 0.35);
        this.chord([262, 392, 523], t + 0.4, 2.6, 0.08, 0.12);
        this.chord([659, 784, 1047, 1568], t + 1.1, 2.4, 0.07, 0.09);
        break;
    }
  }

  private tone(freq: number, t: number, dur: number, gain: number, type: OscillatorType, endFreq?: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6000;
    osc.connect(lp).connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private chord(freqs: number[], t: number, dur: number, gain: number, stagger = 0.03) {
    freqs.forEach((f, i) => {
      this.tone(f, t + i * stagger, dur, gain, 'sine');
      this.tone(f * 2.005, t + i * stagger, dur * 0.5, gain * 0.25, 'sine'); // glassy shimmer
    });
  }

  private click(t: number, dur: number, gain: number, freq: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  private whoosh(t: number, dur: number, from: number, to: number, gain: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(from, t);
    bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
}

export const sounds = new SoundEngine();
