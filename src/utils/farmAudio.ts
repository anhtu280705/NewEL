import { FarmZoneId, WeatherType } from '../types';

export type FarmSfxType =
  | 'step-grass'
  | 'step-stone'
  | 'portal'
  | 'ui-click'
  | 'error'
  | 'dig'
  | 'plant'
  | 'water'
  | 'fertilize'
  | 'pest-catch'
  | 'harvest'
  | 'coin'
  | 'levelup'
  | 'animal-chicken'
  | 'animal-cow'
  | 'animal-sheep'
  | 'animal-dog'
  | 'npc-talk-female'
  | 'npc-talk-male'
  | 'fish-cast'
  | 'fish-catch'
  | 'forage'
  | 'shrine'
  | 'quiz-correct'
  | 'quiz-wrong'
  | 'pickaxe'
  | 'slime-hit'
  | 'cook'
  | 'magic-buff';

export interface FarmAudioPrefs {
  sfxEnabled: boolean;
  bgmEnabled: boolean;
}

const STORAGE_KEY = 'newel_farm_audio_v1';

function loadPrefs(): FarmAudioPrefs {
  const fallback: FarmAudioPrefs = { sfxEnabled: true, bgmEnabled: true };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<FarmAudioPrefs>;
    return {
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      bgmEnabled: typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
    };
  } catch {
    return fallback;
  }
}

function savePrefs(prefs: FarmAudioPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

// MIDI note helper
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface BgmSongDef {
  tempoMs: number; // duration per eighth-note step
  leadType: OscillatorType;
  bassType: OscillatorType;
  leadGain: number;
  bassGain: number;
  melody: Array<number | null>; // MIDI notes (null = rest)
  bass: Array<number | null>;
  birdChance: number;
}

const ZONE_SONGS: Record<FarmZoneId, BgmSongDef> = {
  // Cheerful C-major sunlit meadow melody (~104 BPM eighth notes ~288ms)
  farm: {
    tempoMs: 288,
    leadType: 'triangle',
    bassType: 'sine',
    leadGain: 0.12,
    bassGain: 0.08,
    melody: [
      72, null, 76, 79, 84, null, 79, 76,
      74, null, 77, 81, 79, null, null, null,
      72, 74, 76, 79, 81, null, 79, null,
      76, null, 74, 72, 74, null, null, null,
      76, null, 79, 84, 83, null, 79, null,
      81, null, 77, 74, 72, null, null, null,
      74, 76, 77, 79, 76, null, 72, null,
      74, null, 71, 67, 72, null, null, null,
    ],
    bass: [
      48, null, null, null, 55, null, null, null,
      53, null, null, null, 55, null, null, null,
      48, null, null, null, 52, null, null, null,
      53, null, null, null, 55, null, null, null,
      48, null, null, null, 55, null, null, null,
      53, null, null, null, 48, null, null, null,
      50, null, null, null, 52, null, null, null,
      55, null, null, null, 48, null, null, null,
    ],
    birdChance: 0.08,
  },
  // Lively G-major village square bounce (~112 BPM eighth notes ~268ms)
  town: {
    tempoMs: 268,
    leadType: 'triangle',
    bassType: 'triangle',
    leadGain: 0.11,
    bassGain: 0.06,
    melody: [
      67, 71, 74, null, 79, 78, 76, 74,
      72, null, 76, 79, 78, null, 74, null,
      74, 76, 78, 79, 81, null, 79, 76,
      74, null, 72, 71, 69, null, null, null,
      67, null, 74, 71, 76, null, 79, null,
      81, 79, 78, 76, 74, null, null, null,
      72, 74, 76, null, 71, 74, 79, null,
      78, null, 74, 69, 67, null, null, null,
    ],
    bass: [
      43, null, 50, null, 43, null, 50, null,
      48, null, 52, null, 50, null, 45, null,
      43, null, 50, null, 48, null, 55, null,
      50, null, 45, null, 50, null, null, null,
      43, null, 50, null, 48, null, 52, null,
      45, null, 52, null, 50, null, 45, null,
      48, null, 52, null, 43, null, 50, null,
      50, null, 45, null, 43, null, null, null,
    ],
    birdChance: 0.03,
  },
  // Tranquil A-minor / Fmaj7 forest harp (~86 BPM eighth notes ~348ms)
  woods: {
    tempoMs: 348,
    leadType: 'sine',
    bassType: 'sine',
    leadGain: 0.13,
    bassGain: 0.08,
    melody: [
      69, null, 72, 76, 81, null, 79, 76,
      77, null, 72, 69, 72, null, null, null,
      67, null, 71, 74, 79, null, 76, 74,
      76, null, 72, 69, 64, null, null, null,
      69, null, 76, 72, 77, null, 81, null,
      84, null, 81, 79, 76, null, null, null,
      74, null, 77, 81, 79, null, 74, 71,
      72, null, 69, null, 69, null, null, null,
    ],
    bass: [
      45, null, null, null, 52, null, null, null,
      41, null, null, null, 48, null, null, null,
      43, null, null, null, 50, null, null, null,
      45, null, null, null, 40, null, null, null,
      45, null, null, null, 41, null, null, null,
      48, null, null, null, 43, null, null, null,
      50, null, null, null, 43, null, null, null,
      45, null, null, null, 45, null, null, null,
    ],
    birdChance: 0.12,
  },
  // Mysterious crystal-echo Dorian cavern melody (~96 BPM eighth notes ~310ms)
  mines: {
    tempoMs: 310,
    leadType: 'sine',
    bassType: 'triangle',
    leadGain: 0.11,
    bassGain: 0.075,
    melody: [
      69, null, 72, null, 76, 79, null, 76,
      74, null, 72, 69, null, 64, null, null,
      67, null, 71, 74, 79, null, 76, null,
      74, null, 72, 71, 69, null, null, null,
      76, null, 79, 81, 83, null, 79, null,
      81, null, 76, 74, 72, null, null, null,
      69, null, 74, 72, 71, null, 67, null,
      69, null, 64, null, 69, null, null, null,
    ],
    bass: [
      45, null, null, null, 45, null, null, null,
      41, null, null, null, 41, null, null, null,
      43, null, null, null, 43, null, null, null,
      45, null, null, null, 40, null, null, null,
      45, null, null, null, 43, null, null, null,
      41, null, null, null, 40, null, null, null,
      45, null, null, null, 43, null, null, null,
      45, null, null, null, 45, null, null, null,
    ],
    birdChance: 0,
  },
};

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private prefs: FarmAudioPrefs = loadPrefs();

  // BGM graph
  private bgmMaster: GainNode | null = null;
  private bgmDuck: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmTimer: number | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeGain: GainNode | null = null;

  private bgmRunning = false;
  private bgmZone: FarmZoneId = 'farm';
  private bgmWeather: WeatherType = 'sunny';
  private stepIdx = 0;
  private duckSafetyTimer: number | null = null;

  getPrefs(): FarmAudioPrefs {
    return { ...this.prefs };
  }

  setSfxEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, sfxEnabled: enabled };
    savePrefs(this.prefs);
  }

  setBgmEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, bgmEnabled: enabled };
    savePrefs(this.prefs);
    if (enabled) {
      this.startBgm(this.bgmZone, this.bgmWeather);
    } else {
      this.stopBgm();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Warm pink-ish noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    endFreq: number | null,
    startOffset: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    attack = 0.008
  ): void {
    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + duration;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t1);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, t1);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }

  private playNoise(
    ctx: AudioContext,
    dest: AudioNode,
    startOffset: number,
    duration: number,
    filterType: BiquadFilterType,
    filterFreq: number,
    q: number,
    volume: number
  ): void {
    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + duration;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(q, t0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + Math.min(0.008, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, t1);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    const offset = Math.random() * 1.2;
    src.start(t0, offset, duration + 0.03);
    src.stop(t1 + 0.02);
  }

  private playBirdChirp(ctx: AudioContext, dest: AudioNode): void {
    const base = 1850 + Math.random() * 850;
    this.playTone(ctx, dest, base, base * 1.32, 0, 0.075, 'sine', 0.04, 0.01);
    if (Math.random() < 0.7) {
      this.playTone(ctx, dest, base * 1.15, base * 1.48, 0.11, 0.085, 'sine', 0.035, 0.01);
    }
  }

  playSfx(type: FarmSfxType): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = ctx.destination;

    switch (type) {
      case 'step-grass': {
        this.playNoise(ctx, out, 0, 0.075, 'bandpass', 1100 + Math.random() * 450, 1.3, 0.065);
        this.playTone(ctx, out, 125 + Math.random() * 25, 72, 0, 0.045, 'sine', 0.045, 0.004);
        break;
      }
      case 'step-stone': {
        this.playNoise(ctx, out, 0, 0.048, 'bandpass', 2400 + Math.random() * 600, 2.2, 0.07);
        this.playTone(ctx, out, 280 + Math.random() * 50, 160, 0, 0.038, 'triangle', 0.055, 0.002);
        break;
      }
      case 'ui-click': {
        this.playTone(ctx, out, 520, 680, 0, 0.055, 'triangle', 0.11, 0.004);
        break;
      }
      case 'error': {
        this.playTone(ctx, out, 210, 175, 0, 0.09, 'triangle', 0.14, 0.005);
        this.playTone(ctx, out, 175, 130, 0.09, 0.13, 'triangle', 0.12, 0.005);
        break;
      }
      case 'dig': {
        this.playNoise(ctx, out, 0, 0.14, 'lowpass', 650, 0.9, 0.18);
        this.playTone(ctx, out, 155, 68, 0, 0.11, 'triangle', 0.18, 0.005);
        this.playNoise(ctx, out, 0.06, 0.09, 'bandpass', 1600, 1.2, 0.08);
        break;
      }
      case 'plant': {
        this.playTone(ctx, out, 280, 480, 0, 0.095, 'triangle', 0.16, 0.005);
        this.playNoise(ctx, out, 0.01, 0.065, 'bandpass', 900, 1.5, 0.07);
        break;
      }
      case 'water': {
        this.playNoise(ctx, out, 0, 0.18, 'bandpass', 1500, 0.9, 0.11);
        this.playTone(ctx, out, 440, 620, 0, 0.085, 'sine', 0.12, 0.006);
        this.playTone(ctx, out, 660, 880, 0.065, 0.085, 'sine', 0.11, 0.006);
        this.playTone(ctx, out, 880, 1180, 0.13, 0.095, 'sine', 0.09, 0.006);
        break;
      }
      case 'fertilize': {
        const notes = [880, 1108.73, 1318.5, 1760, 2217.46];
        notes.forEach((n, i) => {
          this.playTone(ctx, out, n, null, i * 0.048, 0.16, 'sine', 0.09, 0.005);
        });
        break;
      }
      case 'pest-catch': {
        this.playTone(ctx, out, 300, 720, 0, 0.14, 'triangle', 0.15, 0.005);
        this.playTone(ctx, out, 988, 1319, 0.1, 0.16, 'sine', 0.12, 0.005);
        this.playTone(ctx, out, 1568, null, 0.17, 0.18, 'sine', 0.09, 0.005);
        break;
      }
      case 'harvest': {
        this.playTone(ctx, out, 420, 660, 0, 0.07, 'triangle', 0.13, 0.004);
        const arp = [523.25, 659.25, 783.99, 1046.5];
        arp.forEach((n, i) => {
          this.playTone(ctx, out, n, null, 0.045 + i * 0.055, 0.2, 'triangle', 0.12, 0.006);
        });
        break;
      }
      case 'coin': {
        this.playTone(ctx, out, 987.77, null, 0, 0.11, 'sine', 0.15, 0.003);
        this.playTone(ctx, out, 1975.5, null, 0, 0.07, 'sine', 0.05, 0.002);
        this.playTone(ctx, out, 1318.51, null, 0.065, 0.24, 'sine', 0.16, 0.003);
        this.playTone(ctx, out, 2637.02, null, 0.065, 0.16, 'sine', 0.05, 0.002);
        break;
      }
      case 'levelup': {
        const fanfare = [523.25, 659.25, 783.99, 1046.5];
        fanfare.forEach((n, i) => {
          this.playTone(ctx, out, n, null, i * 0.085, 0.34, 'triangle', 0.14, 0.006);
          this.playTone(ctx, out, n * 0.5, null, i * 0.085, 0.34, 'sine', 0.07, 0.01);
        });
        // Warm final chord
        [523.25, 659.25, 783.99, 1046.5].forEach((n) => {
          this.playTone(ctx, out, n, null, 0.32, 0.55, 'sine', 0.07, 0.015);
        });
        break;
      }
      case 'portal': {
        this.playNoise(ctx, out, 0, 0.24, 'bandpass', 1200, 1.0, 0.11);
        [587.33, 739.99, 880].forEach((n, i) => {
          this.playTone(ctx, out, n, n * 1.03, i * 0.065, 0.2, 'sine', 0.11, 0.012);
        });
        break;
      }
      case 'animal-chicken': {
        // Staccato double cluck-bawk
        this.playTone(ctx, out, 740, 1120, 0, 0.055, 'triangle', 0.13, 0.004);
        this.playTone(ctx, out, 1080, 620, 0.07, 0.085, 'sawtooth', 0.045, 0.004);
        this.playTone(ctx, out, 780, 1240, 0.16, 0.06, 'triangle', 0.11, 0.004);
        break;
      }
      case 'animal-cow': {
        // Warm low moo through lowpass filter
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(148, t0);
        osc.frequency.linearRampToValueAtTime(160, t0 + 0.08);
        osc.frequency.exponentialRampToValueAtTime(112, t0 + 0.48);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(380, t0);
        filt.Q.setValueAtTime(3.2, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.14, t0 + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.52);
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(out);
        osc.start(t0);
        osc.stop(t0 + 0.54);
        break;
      }
      case 'animal-sheep': {
        // Cute vibrato baaa
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(365, t0);
        osc.frequency.exponentialRampToValueAtTime(310, t0 + 0.36);
        lfo.frequency.setValueAtTime(13, t0);
        lfoGain.gain.setValueAtTime(22, t0);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(720, t0);
        filt.Q.setValueAtTime(2.0, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.39);
        osc.connect(filt);
        filt.connect(gain);
        gain.connect(out);
        lfo.start(t0);
        osc.start(t0);
        lfo.stop(t0 + 0.42);
        osc.stop(t0 + 0.42);
        break;
      }
      case 'animal-dog': {
        // Playful double woof-woof
        this.playTone(ctx, out, 390, 190, 0, 0.095, 'triangle', 0.16, 0.005);
        this.playNoise(ctx, out, 0, 0.075, 'bandpass', 720, 1.5, 0.09);
        this.playTone(ctx, out, 430, 210, 0.15, 0.1, 'triangle', 0.15, 0.005);
        this.playNoise(ctx, out, 0.15, 0.08, 'bandpass', 780, 1.5, 0.085);
        break;
      }
      case 'npc-talk-female': {
        const chirps = [640, 760, 690, 820];
        chirps.forEach((f, i) => {
          this.playTone(ctx, out, f, f * 1.12, i * 0.072, 0.06, 'sine', 0.1, 0.005);
        });
        break;
      }
      case 'npc-talk-male': {
        const chirps = [320, 385, 345, 420];
        chirps.forEach((f, i) => {
          this.playTone(ctx, out, f, f * 1.09, i * 0.078, 0.065, 'triangle', 0.11, 0.006);
        });
        break;
      }
      case 'fish-cast': {
        this.playNoise(ctx, out, 0, 0.18, 'bandpass', 1800, 1.1, 0.11);
        this.playTone(ctx, out, 620, 260, 0.14, 0.11, 'sine', 0.13, 0.004);
        this.playTone(ctx, out, 280, 560, 0.21, 0.085, 'sine', 0.09, 0.004);
        break;
      }
      case 'fish-catch': {
        this.playNoise(ctx, out, 0, 0.22, 'bandpass', 1400, 0.8, 0.13);
        [440, 554.37, 659.25, 880, 1108.73].forEach((n, i) => {
          this.playTone(ctx, out, n, null, 0.06 + i * 0.055, 0.22, 'triangle', 0.12, 0.005);
        });
        break;
      }
      case 'forage': {
        this.playNoise(ctx, out, 0, 0.1, 'bandpass', 1900, 1.4, 0.09);
        this.playTone(ctx, out, 587.33, 880, 0.03, 0.12, 'triangle', 0.14, 0.004);
        this.playTone(ctx, out, 1174.66, null, 0.11, 0.16, 'sine', 0.09, 0.005);
        break;
      }
      case 'shrine': {
        const chord = [587.33, 739.99, 880, 1108.73, 1318.51];
        chord.forEach((n, i) => {
          this.playTone(ctx, out, n, null, i * 0.085, 0.55, 'sine', 0.1, 0.015);
        });
        break;
      }
      case 'quiz-correct': {
        this.playTone(ctx, out, 659.25, null, 0, 0.14, 'sine', 0.13, 0.004);
        this.playTone(ctx, out, 880, null, 0.075, 0.16, 'sine', 0.13, 0.004);
        this.playTone(ctx, out, 1108.73, null, 0.15, 0.26, 'triangle', 0.11, 0.005);
        break;
      }
      case 'quiz-wrong': {
        this.playTone(ctx, out, 329.63, 290, 0, 0.12, 'triangle', 0.13, 0.006);
        this.playTone(ctx, out, 261.63, 220, 0.11, 0.18, 'triangle', 0.12, 0.006);
        break;
      }
      case 'pickaxe': {
        // Metallic clink on ore rock + low cavern thud
        this.playTone(ctx, out, 1680, 920, 0, 0.09, 'triangle', 0.14, 0.002);
        this.playTone(ctx, out, 2460, 1480, 0.008, 0.065, 'sine', 0.08, 0.002);
        this.playNoise(ctx, out, 0.01, 0.11, 'bandpass', 950, 1.3, 0.16);
        break;
      }
      case 'slime-hit': {
        // Squishy bouncy pop impact
        this.playTone(ctx, out, 240, 560, 0, 0.09, 'sine', 0.16, 0.003);
        this.playTone(ctx, out, 460, 180, 0.075, 0.12, 'triangle', 0.14, 0.004);
        break;
      }
      case 'cook': {
        // Cozy sizzle + happy bell ping
        this.playNoise(ctx, out, 0, 0.24, 'bandpass', 2600, 0.7, 0.085);
        [523.25, 659.25, 783.99].forEach((n, i) => {
          this.playTone(ctx, out, n, null, 0.12 + i * 0.06, 0.22, 'sine', 0.12, 0.005);
        });
        break;
      }
      case 'magic-buff': {
        // Shimmering ascending chime chord
        [659.25, 783.99, 1046.5, 1318.5, 1568].forEach((n, i) => {
          this.playTone(ctx, out, n, null, i * 0.06, 0.36, 'sine', 0.11, 0.01);
        });
        break;
      }
    }
  }

  private ensureBgmGraph(ctx: AudioContext): boolean {
    if (this.bgmMaster && this.bgmDuck && this.bgmFilter) return true;
    try {
      this.bgmFilter = ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.setValueAtTime(2800, ctx.currentTime);

      this.bgmDuck = ctx.createGain();
      this.bgmDuck.gain.setValueAtTime(1, ctx.currentTime);

      this.bgmMaster = ctx.createGain();
      this.bgmMaster.gain.setValueAtTime(0.0001, ctx.currentTime);

      this.bgmFilter.connect(this.bgmDuck);
      this.bgmDuck.connect(this.bgmMaster);
      this.bgmMaster.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  private applyWeatherAmbience(ctx: AudioContext): void {
    if (!this.bgmMaster || !this.bgmFilter) return;
    const now = ctx.currentTime;
    const targetCutoff = this.bgmWeather === 'sunset' ? 1450 : this.bgmWeather === 'rainy' ? 2100 : 3200;
    this.bgmFilter.frequency.cancelScheduledValues(now);
    this.bgmFilter.frequency.setTargetAtTime(targetCutoff, now, 0.35);

    // Gentle rain patter loop
    const wantRain = this.bgmWeather === 'rainy' && this.bgmRunning;
    if (wantRain && !this.rainSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1600, now);
      filt.Q.setValueAtTime(0.7, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setTargetAtTime(0.11, now, 0.5);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmMaster);
      src.start(now);
      this.rainSource = src;
      this.rainGain = gain;
    } else if (!wantRain && this.rainSource) {
      try {
        this.rainGain?.gain.setTargetAtTime(0.0001, now, 0.2);
        const s = this.rainSource;
        window.setTimeout(() => {
          try {
            s.stop();
            s.disconnect();
          } catch {
            // ignore
          }
        }, 450);
      } catch {
        // ignore
      }
      this.rainSource = null;
      this.rainGain = null;
    }

    // Soft woodland breeze loop when in woods
    const wantBreeze = this.bgmZone === 'woods' && this.bgmRunning;
    if (wantBreeze && !this.breezeSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(520, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setTargetAtTime(0.055, now, 0.6);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.bgmMaster);
      src.start(now);
      this.breezeSource = src;
      this.breezeGain = gain;
    } else if (!wantBreeze && this.breezeSource) {
      try {
        this.breezeGain?.gain.setTargetAtTime(0.0001, now, 0.2);
        const s = this.breezeSource;
        window.setTimeout(() => {
          try {
            s.stop();
            s.disconnect();
          } catch {
            // ignore
          }
        }, 450);
      } catch {
        // ignore
      }
      this.breezeSource = null;
      this.breezeGain = null;
    }
  }

  private startSequencer(ctx: AudioContext): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    const song = ZONE_SONGS[this.bgmZone];
    this.stepIdx = 0;

    const tick = () => {
      if (!this.bgmRunning || !this.bgmFilter) return;
      const curSong = ZONE_SONGS[this.bgmZone];
      const idx = this.stepIdx % curSong.melody.length;
      const lead = curSong.melody[idx];
      const bass = curSong.bass[idx];
      const stepSec = curSong.tempoMs / 1000;

      if (lead !== null) {
        this.playTone(
          ctx,
          this.bgmFilter,
          midiToFreq(lead),
          null,
          0,
          stepSec * 1.45,
          curSong.leadType,
          curSong.leadGain,
          0.015
        );
      }
      if (bass !== null) {
        this.playTone(
          ctx,
          this.bgmFilter,
          midiToFreq(bass),
          null,
          0,
          stepSec * 2.8,
          curSong.bassType,
          curSong.bassGain,
          0.025
        );
      }
      if (
        this.bgmWeather !== 'rainy' &&
        idx % 8 === 4 &&
        Math.random() < curSong.birdChance
      ) {
        this.playBirdChirp(ctx, this.bgmFilter);
      }
      this.stepIdx += 1;
    };

    tick();
    this.bgmTimer = window.setInterval(tick, song.tempoMs);
  }

  startBgm(zone: FarmZoneId, weather: WeatherType): void {
    this.bgmZone = zone;
    this.bgmWeather = weather;
    if (!this.prefs.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ensureBgmGraph(ctx) || !this.bgmMaster) return;

    if (this.bgmRunning) {
      this.applyWeatherAmbience(ctx);
      return;
    }
    this.bgmRunning = true;
    const now = ctx.currentTime;
    this.bgmMaster.gain.cancelScheduledValues(now);
    this.bgmMaster.gain.setTargetAtTime(0.45, now, 0.35);
    this.applyWeatherAmbience(ctx);
    this.startSequencer(ctx);
  }

  updateBgm(zone: FarmZoneId, weather: WeatherType): void {
    const zoneChanged = zone !== this.bgmZone;
    this.bgmZone = zone;
    this.bgmWeather = weather;
    if (!this.bgmRunning || !this.ctx) return;
    this.applyWeatherAmbience(this.ctx);
    if (zoneChanged) {
      this.startSequencer(this.ctx);
    }
  }

  stopBgm(): void {
    this.bgmRunning = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.duckSafetyTimer !== null) {
      window.clearTimeout(this.duckSafetyTimer);
      this.duckSafetyTimer = null;
    }
    if (this.ctx && this.bgmMaster) {
      const now = this.ctx.currentTime;
      this.bgmMaster.gain.cancelScheduledValues(now);
      this.bgmMaster.gain.setTargetAtTime(0.0001, now, 0.15);
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {
        // ignore
      }
      this.rainSource = null;
      this.rainGain = null;
    }
    if (this.breezeSource) {
      try {
        this.breezeSource.stop();
        this.breezeSource.disconnect();
      } catch {
        // ignore
      }
      this.breezeSource = null;
      this.breezeGain = null;
    }
  }

  duckBgm(ducked: boolean): void {
    if (this.duckSafetyTimer !== null) {
      window.clearTimeout(this.duckSafetyTimer);
      this.duckSafetyTimer = null;
    }
    if (!this.ctx || !this.bgmDuck) return;
    const now = this.ctx.currentTime;
    this.bgmDuck.gain.cancelScheduledValues(now);
    this.bgmDuck.gain.setTargetAtTime(ducked ? 0.2 : 1, now, 0.12);
    if (ducked) {
      this.duckSafetyTimer = window.setTimeout(() => {
        this.duckBgm(false);
      }, 6000);
    }
  }
}

const farmAudio = new FarmAudioEngine();

export const getFarmAudioPrefs = (): FarmAudioPrefs => farmAudio.getPrefs();
export const setFarmSfxEnabled = (enabled: boolean): void => farmAudio.setSfxEnabled(enabled);
export const setFarmBgmEnabled = (enabled: boolean): void => farmAudio.setBgmEnabled(enabled);
export const playFarmSfx = (type: FarmSfxType): void => farmAudio.playSfx(type);
export const startFarmBgm = (zone: FarmZoneId, weather: WeatherType): void =>
  farmAudio.startBgm(zone, weather);
export const updateFarmBgm = (zone: FarmZoneId, weather: WeatherType): void =>
  farmAudio.updateBgm(zone, weather);
export const stopFarmBgm = (): void => farmAudio.stopBgm();
export const duckFarmBgm = (ducked: boolean): void => farmAudio.duckBgm(ducked);
