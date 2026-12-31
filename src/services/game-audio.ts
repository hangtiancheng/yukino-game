import bgmUrl from "@/assets/bgm.mp3";
import type { GameAudioEvent } from "@/utils";
import { createEffectBuffer } from "./effect-synthesis";

export class GameAudio {
  private context: AudioContext | undefined;
  private effectsGain: GainNode | undefined;
  private music: HTMLAudioElement | undefined;
  private readonly buffers = new Map<GameAudioEvent, AudioBuffer>();
  private effectsEnabled = true;
  private musicEnabled = true;
  private unlocked = false;
  private visible = true;
  private lastSoftDrop = -Infinity;

  readonly unlock = (): void => {
    this.unlocked = true;
    if (!this.context && typeof AudioContext === "function") {
      try {
        const context = new AudioContext();
        const effectsGain = context.createGain();
        effectsGain.gain.value = this.effectsEnabled ? 0.72 : 0;
        effectsGain.connect(context.destination);
        this.context = context;
        this.effectsGain = effectsGain;
      } catch {
        // The browser may limit simultaneous audio contexts.
      }
    }
    if (this.context && this.context.state !== "running") {
      void this.context.resume().catch(() => undefined);
    }
    this.syncMusic();
  };

  setPreferences(effects: boolean, music: boolean): void {
    this.effectsEnabled = effects;
    this.musicEnabled = music;
    if (this.context && this.effectsGain) {
      this.effectsGain.gain.setTargetAtTime(
        effects ? 0.72 : 0,
        this.context.currentTime,
        0.008,
      );
    }
    this.syncMusic();
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.syncMusic();
  }

  play(event: GameAudioEvent): void {
    const context = this.context;
    if (!context || !this.effectsGain || !this.effectsEnabled || !this.visible)
      return;
    if (event === "soft-drop") {
      const now = context.currentTime;
      if (now - this.lastSoftDrop < 0.07) return;
      this.lastSoftDrop = now;
    }

    let buffer = this.buffers.get(event);
    if (!buffer) {
      buffer = createEffectBuffer(context, event);
      this.buffers.set(event, buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.effectsGain);
    source.onended = () => source.disconnect();
    source.start();
  }

  dispose(): void {
    if (this.music) {
      this.music.pause();
      this.music.removeAttribute("src");
      this.music.load();
      this.music = undefined;
    }
    if (this.context) void this.context.close().catch(() => undefined);
    this.context = undefined;
    this.effectsGain = undefined;
    this.buffers.clear();
    this.unlocked = false;
    this.lastSoftDrop = -Infinity;
  }

  private syncMusic(): void {
    if (!this.unlocked || !this.musicEnabled || !this.visible) {
      this.music?.pause();
      return;
    }
    if (!this.music) {
      const music = new Audio(bgmUrl);
      music.loop = true;
      music.volume = 0.13;
      if (this.context) {
        const gain = this.context.createGain();
        gain.gain.value = 0.13;
        this.context
          .createMediaElementSource(music)
          .connect(gain)
          .connect(this.context.destination);
        music.volume = 1;
      }
      this.music = music;
    }
    if (this.music.paused) void this.music.play().catch(() => undefined);
  }
}
