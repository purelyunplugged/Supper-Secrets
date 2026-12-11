// Atmospheric Mystery Soundtrack & Subtle Parchment Audio Engine
// Plays the uploaded ambient track when Sound is enabled and synthesizes gentle UI SFX via Web Audio API.

import { AtmosphereSceneId } from '../types/archive';

const AMBIENT_MUSIC_URL = '/assets/aistudio/deuslower-fantasy-medieval-mystery-ambient-292418_a70878ee.mp3';
const PAGE_FLIP_SFX_URL = '/assets/aistudio/PAGE_FLIP_SOUND_dfef9f72.mp3';
const KEY_LOCK_SFX_URL = '/assets/aistudio/KEY_LOCK_767566ca.mp3';

const FIRE_CRACKLING_URL = '/assets/aistudio/FIRE_CRACKLING_9d09a906.mp3';

const ATMOSPHERE_AUDIO_CONFIG: Record<AtmosphereSceneId, { url: string; volume: number }> = {
  'hearth-fire': {
    url: FIRE_CRACKLING_URL,
    volume: 0.45,
  },
  'library-armchairs': {
    url: FIRE_CRACKLING_URL,
    volume: 0.45,
  },
  'moonlit-study': {
    url: FIRE_CRACKLING_URL,
    volume: 0.45,
  },
};

class ArchiveAudioEngine {
  private ctx: AudioContext | null = null;
  private bgMusic: HTMLAudioElement | null = null;
  private atmosphereMusic: HTMLAudioElement | null = null;
  private atmosphereTrackUrl: string | null = null;
  private activeAtmosphereScene: AtmosphereSceneId | null = null;
  private flipPool: HTMLAudioElement[] = [];
  private flipCursor = 0;
  private keyLockAudio: HTMLAudioElement | null = null;
  private unlockListenerBound = false;
  private isEnabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureBgMusic(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgMusic) {
      const audio = new Audio(AMBIENT_MUSIC_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.35;
      this.bgMusic = audio;
    }
    return this.bgMusic;
  }

  private ensureAtmosphereMusic(scene: AtmosphereSceneId): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    const cfg = ATMOSPHERE_AUDIO_CONFIG[scene];
    if (!this.atmosphereMusic || this.atmosphereTrackUrl !== cfg.url) {
      if (this.atmosphereMusic) {
        this.atmosphereMusic.pause();
      }
      const audio = new Audio(cfg.url);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = cfg.volume;
      this.atmosphereMusic = audio;
      this.atmosphereTrackUrl = cfg.url;
    }
    return this.atmosphereMusic;
  }

  private handlePendingAutoplay = (): void => {
    if (!this.isEnabled) {
      this.removeUnlockListeners();
      return;
    }
    const targetAudio = this.activeAtmosphereScene
      ? this.ensureAtmosphereMusic(this.activeAtmosphereScene)
      : this.ensureBgMusic();
    if (targetAudio && targetAudio.paused) {
      targetAudio
        .play()
        .then(() => {
          this.removeUnlockListeners();
        })
        .catch(() => {});
    } else {
      this.removeUnlockListeners();
    }
  };

  private bindUnlockListeners(): void {
    if (this.unlockListenerBound || typeof window === 'undefined') return;
    this.unlockListenerBound = true;
    window.addEventListener('pointerdown', this.handlePendingAutoplay, { passive: true });
    window.addEventListener('keydown', this.handlePendingAutoplay, { passive: true });
  }

  private removeUnlockListeners(): void {
    if (!this.unlockListenerBound || typeof window === 'undefined') return;
    this.unlockListenerBound = false;
    window.removeEventListener('pointerdown', this.handlePendingAutoplay);
    window.removeEventListener('keydown', this.handlePendingAutoplay);
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      if (this.activeAtmosphereScene) {
        this.startAtmosphereMusic(this.activeAtmosphereScene);
      } else {
        this.startAmbientMusic();
      }
    } else {
      this.stopAllBackgroundAudio();
    }
  }

  public setAtmosphereScene(scene: AtmosphereSceneId | null): void {
    if (this.activeAtmosphereScene === scene) return;
    this.activeAtmosphereScene = scene;

    if (scene) {
      if (this.bgMusic && !this.bgMusic.paused) {
        this.bgMusic.pause();
      }
      if (this.isEnabled) {
        this.startAtmosphereMusic(scene);
      }
    } else {
      if (this.atmosphereMusic && !this.atmosphereMusic.paused) {
        this.atmosphereMusic.pause();
        this.atmosphereMusic.currentTime = 0;
      }
      if (this.isEnabled) {
        this.startAmbientMusic();
      }
    }
  }

  private startAtmosphereMusic(scene: AtmosphereSceneId): void {
    if (this.bgMusic && !this.bgMusic.paused) {
      this.bgMusic.pause();
    }
    const audio = this.ensureAtmosphereMusic(scene);
    if (!audio) return;
    if (!audio.paused) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        this.bindUnlockListeners();
      });
    }
  }

  private startAmbientMusic(): void {
    if (this.activeAtmosphereScene) return;
    const audio = this.ensureBgMusic();
    if (!audio) return;
    if (!audio.paused) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser blocked autoplay before user gesture; resume on first interaction
        this.bindUnlockListeners();
      });
    }
  }

  private stopAllBackgroundAudio(): void {
    this.removeUnlockListeners();
    if (this.bgMusic && !this.bgMusic.paused) {
      this.bgMusic.pause();
    }
    if (this.atmosphereMusic && !this.atmosphereMusic.paused) {
      this.atmosphereMusic.pause();
    }
  }

  public playTick(force = false): void {
    if (!force && !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.032);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playBookFlip(force = false): void {
    if (!force && !this.isEnabled) return;
    if (typeof window === 'undefined') {
      this.playPageTurn(force);
      return;
    }
    try {
      if (this.flipPool.length < 4) {
        const audio = new Audio(PAGE_FLIP_SFX_URL);
        audio.preload = 'auto';
        audio.volume = 0.55;
        this.flipPool.push(audio);
      }
      const player = this.flipPool[this.flipCursor % this.flipPool.length];
      this.flipCursor += 1;
      player.pause();
      player.currentTime = 0;
      const p = player.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          this.playPageTurn(force);
        });
      }
    } catch {
      this.playPageTurn(force);
    }
  }

  public playPageTurn(force = false): void {
    if (!force && !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.14;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playLockClick(force = false): void {
    if (!force && !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playKeyLock(force = false): void {
    if (!force && !this.isEnabled) return;
    if (typeof window === 'undefined') {
      this.playLockClick();
      return;
    }
    try {
      if (!this.keyLockAudio) {
        const audio = new Audio(KEY_LOCK_SFX_URL);
        audio.preload = 'auto';
        audio.volume = 0.72;
        this.keyLockAudio = audio;
      }
      this.keyLockAudio.pause();
      this.keyLockAudio.currentTime = 0;
      const p = this.keyLockAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          this.playLockClick();
        });
      }
    } catch {
      this.playLockClick();
    }
  }

  public playChime(force = false): void {
    if (!force && !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [392.0, 493.88, 587.33, 783.99]; // G4 B4 D5 G5 warm chord
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.45);
    });
  }

  public playBrassBell(force = false): void {
    if (!force && !this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Crisp antique brass desk-bell harmonic partials + bright striker ping
    const partials: Array<{ freq: number; gain: number; decay: number }> = [
      { freq: 880.0, gain: 0.09, decay: 1.9 },
      { freq: 1764.0, gain: 0.055, decay: 1.45 },
      { freq: 2637.0, gain: 0.032, decay: 0.95 },
      { freq: 3528.0, gain: 0.018, decay: 0.55 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.gain, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }
}

export const archiveAudio = new ArchiveAudioEngine();
