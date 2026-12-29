import { SoundEvent } from './types';

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(value: boolean): void {
    this.muted = value;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  play(event: SoundEvent): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    switch (event.type) {
      case 'shoot': {
        this.tone(now, 'triangle', 480 * jitter, 140, 0.065, 0.13);
        this.noiseBurst(now, 0.04, 0.055, 1900);
        break;
      }
      case 'empty': {
        this.tone(now, 'square', 220, 150, 0.04, 0.06);
        break;
      }
      case 'reloadStart': {
        this.tone(now, 'triangle', 340, 220, 0.06, 0.08);
        this.tone(now + 0.06, 'sine', 520, 400, 0.05, 0.05);
        break;
      }
      case 'reloadComplete': {
        this.tone(now, 'triangle', 420, 560, 0.06, 0.09);
        this.tone(now + 0.065, 'triangle', 640, 820, 0.08, 0.1);
        break;
      }
      case 'hit': {
        this.tone(now, 'square', 300 * jitter, 180, 0.045, 0.06);
        break;
      }
      case 'kill': {
        const comboBoost = Math.min(1.5, 1 + (event.combo ?? 1) * 0.04);
        this.tone(now, 'triangle', 260 * comboBoost * jitter, 95, 0.13, 0.14);
        this.noiseBurst(now, 0.08, 0.09, 1100);
        break;
      }
      case 'heavyKill': {
        this.tone(now, 'sawtooth', 165, 58, 0.22, 0.16);
        this.noiseBurst(now, 0.15, 0.14, 720);
        break;
      }
      case 'dash': {
        this.noiseBurst(now, 0.12, 0.085, 850);
        this.tone(now, 'sine', 240, 460, 0.1, 0.06);
        break;
      }
      case 'playerHurt': {
        this.tone(now, 'sawtooth', 180, 62, 0.2, 0.18);
        this.noiseBurst(now, 0.1, 0.1, 520);
        break;
      }
      case 'medkit': {
        this.tone(now, 'sine', 520, 660, 0.09, 0.1);
        this.tone(now + 0.08, 'sine', 660, 880, 0.14, 0.11);
        break;
      }
      case 'telegraph': {
        this.tone(now, 'sine', 380, 680, 0.18, 0.055);
        break;
      }
      case 'enemyShoot': {
        this.tone(now, 'sawtooth', 320 * jitter, 150, 0.08, 0.08);
        break;
      }
      case 'waveUp': {
        this.tone(now, 'triangle', 440, 440, 0.09, 0.1);
        this.tone(now + 0.09, 'triangle', 554, 554, 0.09, 0.1);
        this.tone(now + 0.18, 'triangle', 659, 880, 0.22, 0.11);
        break;
      }
      case 'upgradePick': {
        this.tone(now, 'sine', 523, 659, 0.08, 0.11);
        this.tone(now + 0.075, 'sine', 659, 784, 0.09, 0.11);
        this.tone(now + 0.15, 'triangle', 784, 1046, 0.18, 0.12);
        break;
      }
      case 'trapHit': {
        this.tone(now, 'sawtooth', 260, 110, 0.16, 0.12);
        this.tone(now + 0.08, 'square', 175, 92, 0.14, 0.08);
        break;
      }
      case 'buffPick': {
        this.tone(now, 'sine', 523, 698, 0.09, 0.11);
        this.tone(now + 0.07, 'triangle', 698, 987, 0.15, 0.12);
        break;
      }
      case 'bombExplode': {
        this.tone(now, 'sawtooth', 140, 38, 0.36, 0.22);
        this.tone(now, 'triangle', 95, 32, 0.42, 0.18);
        this.noiseBurst(now, 0.32, 0.22, 620);
        break;
      }
      case 'gameOver': {
        this.tone(now, 'triangle', 320, 220, 0.18, 0.13);
        this.tone(now + 0.16, 'triangle', 220, 120, 0.34, 0.14);
        break;
      }
    }
  }

  private tone(
    start: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private noiseBurst(start: number, duration: number, gainPeak: number, filterFreq: number): void {
    if (!this.ctx) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, start);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(start);
    source.stop(start + duration + 0.02);
  }
}

export const gameAudio = new GameAudio();
