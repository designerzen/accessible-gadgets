import {
  ButtonSynth,
  profiles,
  sanitize,
  scheduleImpact,
  type Parameters,
  type Phase,
  type Profile,
} from './vendor/button-synth/synth';

// The upstream engine supplies synthesis, output protection and voice cleanup.
// This deliberately short tonal profile makes neighbouring values comparable.
export const tickProfile: Profile = {
  id: 'value-tick', name: 'Value tick', samples: 0,
  down: { notes: [{ frequency: 440, at: 0, duration: .035, wave: 'sine' }], modes: [], decay: .012, brightness: 2500, noise: 0, bounce: 0, level: .65 },
  up: { notes: [{ frequency: 440, at: 0, duration: .02, wave: 'sine' }], modes: [], decay: .012, brightness: 2500, noise: 0, bounce: 0, level: .4 },
};

export function valuePitch(value: number, min: number, max: number): number {
  if (![value, min, max].every(Number.isFinite) || max <= min) return 0;
  return -12 + Math.max(0, Math.min(1, (value - min) / (max - min))) * 24;
}

type Cue = 'tick' | 'press' | 'on' | 'off' | 'select' | 'success' | 'error' | 'focus';
const presets: Record<Exclude<Cue, 'tick'>, string> = {
  press: 'hi75-soft', on: 'game-pixel-toggle', off: 'game-pixel-toggle',
  select: 'game-8bit-select', success: 'game-console-confirm', error: 'game-menu-error', focus: 'game-pause-blip',
};

// Matches upstream ButtonSynth's memoryless limiter curve so external contexts sound identical.
const limiterCurve = new Float32Array(8193);
for (let i = 0; i < limiterCurve.length; i++) {
  const x = (i / (limiterCurve.length - 1) * 2 - 1) * 4;
  limiterCurve[i] = Math.sign(x) * (Math.abs(x) <= .65 ? Math.abs(x) : .65 + .3 * Math.tanh((Math.abs(x) - .65) / .3));
}

/** Plays button-synth impacts into a host-owned AudioContext without ever closing it. */
class ExternalContextSynth {
  readonly context: AudioContext;
  readonly destination: AudioNode;
  private output?: GainNode;
  private input?: GainNode;
  private limiter?: WaveShaperNode;
  private voices: { disconnect: () => void; timer: ReturnType<typeof setTimeout> }[] = [];
  private muted: boolean;

  constructor(context: AudioContext, destination: AudioNode = context.destination, muted = false) {
    this.context = context;
    this.destination = destination;
    this.muted = muted;
  }

  private ensureGraph() {
    if (this.context.state === 'closed') throw new Error('AudioContext is closed.');
    if (!this.input || !this.output) {
      const output = this.context.createGain();
      output.gain.value = this.muted ? 0 : 1;
      output.connect(this.destination);
      const input = this.context.createGain();
      input.gain.value = .25;
      const limiter = this.context.createWaveShaper();
      limiter.curve = limiterCurve;
      input.connect(limiter).connect(output);
      this.output = output;
      this.limiter = limiter;
      this.input = input;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.output && this.context.state !== 'closed') {
      this.output.gain.setTargetAtTime(muted ? 0 : 1, this.context.currentTime, .008);
    }
  }

  async trigger(profile: Profile | string, phase: Phase = 'down', parameters: Partial<Parameters> = {}, seed?: number) {
    const selected = typeof profile === 'string' ? profiles.find(p => p.id === profile) : profile;
    if (!selected) throw new Error('Unknown sound preset.');
    this.ensureGraph();
    if (this.context.state === 'suspended') await this.context.resume();
    while (this.voices.length >= 24) {
      const old = this.voices.shift()!;
      clearTimeout(old.timer);
      old.disconnect();
    }
    const p = sanitize(parameters);
    const voice = scheduleImpact(
      this.context,
      this.input!,
      selected,
      phase,
      p,
      this.context.currentTime + .003,
      seed ?? (p.variation === 0 ? 42 : Math.floor(Math.random() * 2 ** 32)),
    );
    const entry = {
      disconnect: voice.disconnect,
      timer: setTimeout(() => {
        voice.disconnect();
        this.voices = this.voices.filter(v => v !== entry);
      }, Math.max(0, (voice.end - this.context.currentTime) * 1000 + 50)),
    };
    this.voices.push(entry);
  }

  dispose() {
    this.voices.forEach(v => { clearTimeout(v.timer); v.disconnect(); });
    this.voices = [];
    this.input?.disconnect();
    this.limiter?.disconnect();
    this.output?.disconnect();
    this.input = undefined;
    this.limiter = undefined;
    this.output = undefined;
  }
}

export class FeedbackAudio extends EventTarget {
  private synth?: ButtonSynth;
  private external?: ExternalContextSynth;
  enabled = false;
  volume = .35;
  unavailable = false;

  constructor() {
    super();
    try {
      this.enabled = localStorage.getItem('ag-sound') === 'on';
      const volume = Number(localStorage.getItem('ag-volume') ?? .35);
      if (Number.isFinite(volume)) this.volume = Math.max(0, Math.min(1, volume));
    } catch { /* Storage is optional. */ }
  }

  /** The currently attached host AudioContext, if one was supplied via setAudioContext(). */
  get audioContext(): AudioContext | undefined {
    return this.external?.context;
  }

  /**
   * Route all widget cues through an existing host-owned AudioContext (and optional destination node).
   * Pass `null` to detach and return to the default lazy internal AudioContext.
   * Host-owned contexts are never closed by Accessible Gadgets.
   */
  setAudioContext(context: AudioContext | null, destination?: AudioNode) {
    if (context && destination && destination.context !== context) {
      throw new RangeError('Destination AudioNode must belong to the provided AudioContext.');
    }
    if (context === null) {
      if (!this.external) return;
      this.external.dispose();
      this.external = undefined;
      this.unavailable = false;
      this.dispatchEvent(new Event('settingschange'));
      return;
    }
    const target = destination ?? context.destination;
    if (this.external?.context === context && this.external.destination === target) return;
    if (this.synth) {
      void this.synth.dispose();
      this.synth = undefined;
    }
    this.external?.dispose();
    this.external = new ExternalContextSynth(context, target, !this.enabled);
    this.unavailable = false;
    this.dispatchEvent(new Event('settingschange'));
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.external?.setMuted(!enabled);
    this.synth?.setMuted(!enabled);
    try { localStorage.setItem('ag-sound', enabled ? 'on' : 'off'); } catch { /* Optional. */ }
    this.dispatchEvent(new Event('settingschange'));
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    try { localStorage.setItem('ag-volume', String(this.volume)); } catch { /* Optional. */ }
    this.dispatchEvent(new Event('settingschange'));
  }

  async play(cue: Cue, pitch = 0): Promise<void> {
    if (!this.enabled || this.volume === 0) return;
    try {
      const target = this.external ?? (this.synth ??= new ButtonSynth());
      await target.trigger(cue === 'tick' ? tickProfile : presets[cue], cue === 'off' ? 'up' : 'down', {
        pitch, volume: this.volume * (cue === 'focus' ? .25 : 1),
        variation: 0, decay: cue === 'tick' ? .6 : .55, bounce: 0,
      }, 42);
      if (this.unavailable) { this.unavailable = false; this.dispatchEvent(new Event('settingschange')); }
    } catch {
      this.unavailable = true;
      this.dispatchEvent(new Event('settingschange'));
    }
  }

  async dispose() {
    this.external?.dispose();
    await this.synth?.dispose();
    this.synth = undefined;
  }
}

const AUDIO_SINGLETON_KEY = Symbol.for('accessible-gadgets.audio');
const globalRegistry = globalThis as Record<PropertyKey, unknown>;

function getSharedAudio(): FeedbackAudio {
  const existing = globalRegistry[AUDIO_SINGLETON_KEY];
  if (existing instanceof FeedbackAudio) return existing;
  const instance = new FeedbackAudio();
  globalRegistry[AUDIO_SINGLETON_KEY] = instance;
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => { void instance.dispose(); });
  }
  return instance;
}

export const audio: FeedbackAudio = getSharedAudio();

export function pulse(element: HTMLElement) {
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof element.getAnimations === 'function') {
    element.getAnimations().forEach(animation => animation.cancel());
  }
  if (typeof element.animate !== 'function') return;
  const style = getComputedStyle(element);
  const ring = style.getPropertyValue('--ag-feedback-ring').trim()
    || `color-mix(in oklch, ${style.getPropertyValue('--ag-accent').trim() || 'currentColor'} 45%, transparent)`;
  element.animate([
    { outline: `3px solid ${ring || 'currentColor'}`, outlineOffset: '4px' },
    { outline: '3px solid transparent', outlineOffset: '9px' },
  ], { duration: 280, easing: 'ease-out' });
}
