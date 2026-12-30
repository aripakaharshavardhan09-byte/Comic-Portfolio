/**
 * Optional, user-enabled synthesized sound effects using Web Audio API.
 * Strictly NO music, NO external audio files, and OFF by default.
 */
class IntroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private activeNodes: Set<AudioNode> = new Set();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
    } else {
      this.stopAll();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private track(node: AudioNode, endCallback?: () => void): void {
    this.activeNodes.add(node);
    const done = () => {
      this.activeNodes.delete(node);
      endCallback?.();
    };
    if ('onended' in node) {
      (node as OscillatorNode | AudioBufferSourceNode).onended = done;
    }
  }

  /** Mechanical keyboard burst (CLACK!) */
  public playClack(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const offsets = [0, 0.085, 0.165];
    for (const offset of offsets) {
      const t = ctx.currentTime + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 0.032);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1650 + Math.random() * 550, t);
      filter.Q.setValueAtTime(2.6, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      this.track(src);
      src.start(t);
      src.stop(t + 0.035);
    }
  }

  /** Coffee mug impact (THUD!) */
  public playThud(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.24, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);

    osc.connect(gain);
    gain.connect(ctx.destination);
    this.track(osc);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  /** Electric plug spark (ZAP!) */
  public playZap(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.11);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(680, t + 0.1);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.11, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    this.track(src);
    src.start(t);
    src.stop(t + 0.115);
  }

  /** Crisp microswitch click (CLICK!) */
  public playClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1900, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.022);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

    osc.connect(gain);
    gain.connect(ctx.destination);
    this.track(osc);
    osc.start(t);
    osc.stop(t + 0.032);
  }

  public stopAll(): void {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node) {
          (node as OscillatorNode | AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes.clear();
  }

  public dispose(): void {
    this.stopAll();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.enabled = false;
  }
}

export const introSound = new IntroSoundEngine();
