/* ================================================================
   AUDIO.TS — Background music + SFX manager for each zone
================================================================ */

const ZONE_THEMES: Record<string, ZoneTheme> = {
  dock: {
    drones: [
      { wave: 'sine', freq: 110, gain: 0.09 },
      { wave: 'triangle', freq: 165, gain: 0.06, detune: -12 },
    ],
    pulses: [
      { wave: 'sine', base: 220, pattern: [0, 3, 5, 3], gain: 0.06, interval: 1.2, attack: 0.02, release: 0.14 },
    ],
    filter: { type: 'lowpass', frequency: 1200, q: 0.8 },
  },
  shallows: {
    drones: [
      { wave: 'triangle', freq: 165, gain: 0.07 },
      { wave: 'sine', freq: 247, gain: 0.05, detune: 6 },
    ],
    pulses: [
      { wave: 'triangle', base: 220, pattern: [0, 2, 4, 2], gain: 0.07, interval: 0.95, attack: 0.01, release: 0.08 },
    ],
    filter: { type: 'lowpass', frequency: 1600, q: 1.1 },
  },
  reef: {
    drones: [
      { wave: 'sine', freq: 130, gain: 0.08 },
      { wave: 'triangle', freq: 196, gain: 0.06, detune: -8 },
    ],
    pulses: [
      { wave: 'triangle', base: 196, pattern: [0, 4, 7, 9], gain: 0.06, interval: 1.1, attack: 0.02, release: 0.12 },
    ],
    filter: { type: 'lowpass', frequency: 1400, q: 0.9 },
  },
  kelp: {
    drones: [
      { wave: 'triangle', freq: 82, gain: 0.08 },
      { wave: 'sine', freq: 123, gain: 0.05, detune: 4 },
    ],
    pulses: [
      { wave: 'sine', base: 164, pattern: [0, 2, 1, 4], gain: 0.05, interval: 1.35, attack: 0.03, release: 0.15 },
    ],
    filter: { type: 'lowpass', frequency: 1100, q: 0.7 },
  },
  openwater: {
    drones: [
      { wave: 'sine', freq: 98, gain: 0.09 },
      { wave: 'triangle', freq: 147, gain: 0.06, detune: -6 },
    ],
    pulses: [
      { wave: 'triangle', base: 196, pattern: [0, 7, 10, 7], gain: 0.07, interval: 1.25, attack: 0.02, release: 0.13 },
    ],
    filter: { type: 'lowpass', frequency: 1300, q: 1 },
  },
  twilight: {
    drones: [
      { wave: 'sine', freq: 55, gain: 0.08 },
      { wave: 'triangle', freq: 110, gain: 0.06, detune: -10 },
    ],
    pulses: [
      { wave: 'triangle', base: 220, pattern: [0, 5, 8, 5], gain: 0.06, interval: 1.4, attack: 0.03, release: 0.16 },
    ],
    filter: { type: 'lowpass', frequency: 1100, q: 0.9 },
  },
  bioluminescent: {
    drones: [
      { wave: 'sine', freq: 220, gain: 0.08 },
      { wave: 'triangle', freq: 330, gain: 0.05, detune: 8 },
    ],
    pulses: [
      { wave: 'sine', base: 330, pattern: [0, 3, 6, 10], gain: 0.05, interval: 1.05, attack: 0.015, release: 0.12 },
    ],
    filter: { type: 'lowpass', frequency: 1800, q: 1.2 },
  },
  trench: {
    drones: [
      { wave: 'sine', freq: 55, gain: 0.1 },
      { wave: 'triangle', freq: 74, gain: 0.06, detune: -12 },
    ],
    pulses: [
      { wave: 'sine', base: 98, pattern: [0, 1, 3, 0], gain: 0.05, interval: 1.45, attack: 0.02, release: 0.16 },
    ],
    filter: { type: 'lowpass', frequency: 1000, q: 0.75 },
  },
  seafloor: {
    drones: [
      { wave: 'sine', freq: 110, gain: 0.1 },
      { wave: 'triangle', freq: 165, gain: 0.06, detune: 12 },
    ],
    pulses: [
      { wave: 'triangle', base: 220, pattern: [0, 4, 7, 11], gain: 0.06, interval: 1.1, attack: 0.02, release: 0.14 },
    ],
    filter: { type: 'lowpass', frequency: 1400, q: 1 },
  },
  victory: {
    drones: [
      { wave: 'triangle', freq: 196, gain: 0.08 },
      { wave: 'sine', freq: 294, gain: 0.06, detune: 5 },
    ],
    pulses: [
      { wave: 'sine', base: 440, pattern: [0, 3, 5, 8], gain: 0.08, interval: 0.9, attack: 0.015, release: 0.12 },
    ],
    filter: { type: 'lowpass', frequency: 1700, q: 1.2 },
  },
  default: {
    drones: [
      { wave: 'sine', freq: 110, gain: 0.07 },
    ],
    pulses: [
      { wave: 'sine', base: 220, pattern: [0, 4, 7], gain: 0.05, interval: 1.3, attack: 0.02, release: 0.12 },
    ],
  },
};

interface ThemePulse {
  wave: OscillatorType;
  base: number;
  pattern: number[];
  gain: number;
  interval: number;
  attack: number;
  release: number;
  detune?: number;
}

interface ThemeDrone {
  wave: OscillatorType;
  freq: number;
  gain: number;
  detune?: number;
}

interface ThemeFilter {
  type: BiquadFilterType;
  frequency: number;
  q?: number;
}

interface ZoneTheme {
  drones: ThemeDrone[];
  pulses?: ThemePulse[];
  filter?: ThemeFilter;
}

class AudioManager {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentTheme = '';
  private themeStopper: (() => void) | null = null;
  private enabled = true;
  private button: HTMLButtonElement | null = null;

  constructor() {
    this.enabled = localStorage.getItem('audio-enabled') !== 'false';
    document.addEventListener('click', () => void this.unlock(), { once: true });
  }

  public init(): void {
    if (this.enabled) {
      this.createContext();
    }
    this.setupToggleButton();
  }

  private createContext(): void {
    if (this.context) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    this.context = new AC();
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0.14;
    this.masterGain.connect(this.context.destination);
  }

  private async unlock(): Promise<void> {
    if (!this.enabled) return;
    if (!this.context) this.createContext();
    if (!this.context) return;
    if (this.context.state === 'suspended') {
      try {
        await this.context.resume();
      } catch {
        // ignore resume failure
      }
    }
  }

  public setupToggleButton(): void {
    this.button = document.getElementById('audio-toggle') as HTMLButtonElement | null;
    if (!this.button) return;
    // Prevent duplicate listener attachment
    if ((this.button as any).__audioListenerAttached) return;
    (this.button as any).__audioListenerAttached = true;
    this.button.addEventListener('click', event => {
      event.stopPropagation();
      this.toggle();
    });
    this.updateToggleButton();
  }

  private updateToggleButton(): void {
    if (!this.button) return;
    this.button.textContent = this.enabled ? '🔊' : '🔇';
    this.button.title = this.enabled ? 'Sound on' : 'Sound off';
    this.button.setAttribute('aria-pressed', String(this.enabled));
    this.button.classList.toggle('audio-off', !this.enabled);
    this.button.classList.toggle('audio-on', this.enabled);
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    localStorage.setItem('audio-enabled', enabled ? 'true' : 'false');
    if (!enabled) {
      this.stopTheme();
    } else {
      this.createContext();
      if (this.currentTheme) {
        this.playZoneTheme(this.currentTheme);
      }
    }
    this.updateToggleButton();
  }

  public toggle(): void {
    this.setEnabled(!this.enabled);
  }

  public playZoneTheme(zoneId: string): void {
    if (!this.enabled) return;
    if (this.currentTheme === zoneId && this.themeStopper) return;
    this.currentTheme = zoneId;
    this.stopTheme();
    this.createContext();
    if (!this.context || !this.masterGain) return;

    const theme = ZONE_THEMES[zoneId] || ZONE_THEMES.default;
    this.themeStopper = this.startTheme(theme);
  }

  public stopTheme(): void {
    if (this.themeStopper) {
      this.themeStopper();
      this.themeStopper = null;
    }
  }

  private startTheme(theme: ZoneTheme): () => void {
    if (!this.context || !this.masterGain) return () => undefined;
    const now = this.context.currentTime;
    const nodes: Array<OscillatorNode | GainNode | BiquadFilterNode> = [];

    const target = theme.filter ? this.context.createBiquadFilter() : this.masterGain;
    if (theme.filter && target instanceof BiquadFilterNode) {
      target.type = theme.filter.type;
      target.frequency.value = theme.filter.frequency;
      target.Q.value = theme.filter.q ?? 1;
      target.connect(this.masterGain);
      nodes.push(target);
    }

    const output = target;

    theme.drones.forEach(drone => {
      const osc = this.context!.createOscillator();
      const gain = this.context!.createGain();
      osc.type = drone.wave;
      osc.frequency.value = drone.freq;
      if (drone.detune) osc.detune.value = drone.detune;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(drone.gain, now + 1.1);
      gain.gain.setTargetAtTime(0, now + 9, 1.5);
      osc.connect(gain).connect(output);
      osc.start(now);
      osc.stop(now + 18);
      nodes.push(osc, gain);
    });

    const timers: number[] = [];
    theme.pulses?.forEach(pulse => {
      let index = 0;
      const playStep = () => {
        const offset = pulse.pattern[index % pulse.pattern.length];
        if (offset !== null && offset !== undefined) {
          const frequency = pulse.base * Math.pow(2, offset / 12);
          this.playTone(frequency, pulse.wave, pulse.gain, pulse.attack, pulse.release, 0.28, pulse.detune);
        }
        index += 1;
      };
      playStep();
      timers.push(window.setInterval(playStep, pulse.interval * 1000));
    });

    return () => {
      timers.forEach(clearInterval);
      nodes.forEach(node => {
        try {
          if (node instanceof OscillatorNode) node.stop();
          node.disconnect();
        } catch {
          // ignore
        }
      });
    };
  }

  private playTone(
    frequency: number,
    wave: OscillatorType,
    gainValue: number,
    attack: number,
    release: number,
    duration: number,
    detune?: number,
  ): void {
    if (!this.context || !this.masterGain) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = wave;
    osc.frequency.value = frequency;
    if (detune) osc.detune.value = detune;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainValue, now + attack);
    gain.gain.setValueAtTime(gainValue, now + duration - release);
    gain.gain.linearRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playSfx(name: 'dialog' | 'zone-enter' | 'success' | 'error' | 'victory'): void {
    if (!this.enabled) return;
    if (!this.context) this.createContext();
    if (!this.context) return;

    switch (name) {
      case 'dialog':
        this.playTone(420, 'sine', 0.045, 0.01, 0.08, 0.16);
        break;
      case 'zone-enter':
        this.playTone(220, 'triangle', 0.08, 0.02, 0.18, 0.24);
        this.playTone(330, 'sine', 0.04, 0.02, 0.12, 0.22);
        break;
      case 'success':
        this.playTone(660, 'triangle', 0.1, 0.01, 0.12, 0.18);
        this.playTone(880, 'sine', 0.08, 0.01, 0.1, 0.16);
        break;
      case 'error':
        this.playTone(180, 'sawtooth', 0.11, 0.01, 0.18, 0.24);
        this.playTone(140, 'sine', 0.06, 0.02, 0.16, 0.2);
        break;
      case 'victory':
        this.playTone(440, 'triangle', 0.1, 0.01, 0.16, 0.26);
        this.playTone(550, 'sine', 0.07, 0.01, 0.14, 0.2);
        break;
    }
  }
}

export const Audio = new AudioManager();
