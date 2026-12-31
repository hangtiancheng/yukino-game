import type {
  ReactiveController,
  ReactiveControllerHost,
} from "@yukino.js/lit-jsx";

import { FIXED_STEP_MS, MAX_FRAME_MS } from "@/constants";
import type { Difficulty } from "@/schema";
import { captureException } from "@/services";
import { GameAudio } from "@/services/game-audio";
import {
  createLeaderboardEntry,
  difficultyAtom,
  effectsAtom,
  gameStore,
  insertLeaderboardEntry,
  leaderboardAtom,
  musicAtom,
  playerNameAtom,
  rendererKindAtom,
  themeAtom,
} from "@/stores";
import type { GameState } from "@/types";
import {
  createInitialGameState,
  getAudioEvent,
  pauseGame,
  safelyUpdateGameState,
  startGame,
  updateGameState,
} from "@/utils";
import { GameControls } from "./game-input";

export class GameSession implements ReactiveController {
  state = createInitialGameState(gameStore.get(difficultyAtom));
  readonly audio = new GameAudio();
  readonly controls = new GameControls(() => this.restart());
  private readonly listeners = new Set<(state: GameState) => void>();
  private cleanups: (() => void)[] = [];
  private frame = 0;
  private previousTime: number | undefined;
  private accumulatedMs = 0;
  private activeWindow = false;
  private readonly host: ReactiveControllerHost;

  constructor(host: ReactiveControllerHost) {
    this.host = host;
    host.addController(this);
  }

  get windowActive(): boolean {
    return this.activeWindow;
  }

  hostConnected(): void {
    const refresh = () => this.host.requestUpdate();
    this.cleanups = [
      gameStore.sub(difficultyAtom, () =>
        this.reset(gameStore.get(difficultyAtom)),
      ),
      gameStore.sub(effectsAtom, () => {
        this.updateAudio();
        refresh();
      }),
      gameStore.sub(musicAtom, () => {
        this.updateAudio();
        refresh();
      }),
      gameStore.sub(leaderboardAtom, refresh),
      gameStore.sub(playerNameAtom, refresh),
      gameStore.sub(rendererKindAtom, refresh),
      gameStore.sub(themeAtom, refresh),
    ];
    this.updateAudio();
    const difficulty = gameStore.get(difficultyAtom);
    if (this.state.difficulty !== difficulty) this.reset(difficulty);
    this.handleVisibilityChange();
    window.addEventListener("keyup", this.controls.keyUp);
    window.addEventListener("blur", this.handleWindowBlur);
    window.addEventListener("focus", this.handleWindowFocus);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    this.frame = requestAnimationFrame(this.tick);
  }

  hostDisconnected(): void {
    cancelAnimationFrame(this.frame);
    this.previousTime = undefined;
    this.accumulatedMs = 0;
    this.controls.reset();
    this.audio.dispose();
    for (const cleanup of this.cleanups) cleanup();
    this.cleanups = [];
    window.removeEventListener("keyup", this.controls.keyUp);
    window.removeEventListener("blur", this.handleWindowBlur);
    window.removeEventListener("focus", this.handleWindowFocus);
    document.removeEventListener(
      "visibilitychange",
      this.handleVisibilityChange,
    );
  }

  subscribe(listener: (state: GameState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  readonly start = (): void => {
    if (!this.windowActive) return;
    this.audio.unlock();
    if (this.state.phase === "lost") this.restart();
    if (this.state.phase === "ready") this.publish(startGame(this.state));
  };

  pause(): void {
    if (this.state.phase !== "running") return;
    this.publish(pauseGame(this.state));
  }

  readonly restart = (): void => {
    this.reset(this.state.difficulty);
  };

  readonly advance = (): void => {
    if (!this.windowActive) return;
    const previous = this.state;
    const input = this.controls.takeInput();
    this.publish(
      safelyUpdateGameState(
        previous,
        () => updateGameState(previous, input, FIXED_STEP_MS),
        captureException,
      ),
    );
  };

  private reset(difficulty: Difficulty): void {
    this.controls.reset();
    this.publish(createInitialGameState(difficulty));
  }

  private publish(next: GameState): void {
    const previous = this.state;
    if (next === previous) return;
    if (next.phase === "paused" || next.phase === "lost") this.controls.reset();
    this.state = next;
    const event = getAudioEvent(previous, next);
    if (event) this.audio.play(event);
    if (next.phase === "lost" && previous.phase !== "lost") {
      const entry = createLeaderboardEntry(
        gameStore.get(playerNameAtom),
        next.stats.score,
        next.stats.lines,
        next.stats.level,
        next.difficulty,
      );
      gameStore.set(leaderboardAtom, (entries) =>
        insertLeaderboardEntry(entries, entry),
      );
    }
    if (
      next.phase !== previous.phase ||
      next.difficulty !== previous.difficulty ||
      next.stats.score !== previous.stats.score ||
      next.stats.lines !== previous.stats.lines ||
      next.stats.level !== previous.stats.level ||
      Math.floor(next.stats.elapsedMs / 1000) !==
        Math.floor(previous.stats.elapsedMs / 1000)
    )
      this.host.requestUpdate();
    for (const listener of this.listeners) listener(next);
  }

  private readonly tick = (time: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    if (!this.windowActive) return;
    this.accumulatedMs += Math.min(
      time - (this.previousTime ?? time),
      MAX_FRAME_MS,
    );
    this.previousTime = time;
    while (this.accumulatedMs >= FIXED_STEP_MS) {
      this.accumulatedMs -= FIXED_STEP_MS;
      this.advance();
    }
  };

  private updateAudio(): void {
    this.audio.setPreferences(
      gameStore.get(effectsAtom),
      gameStore.get(musicAtom),
    );
  }

  private readonly handleWindowBlur = (): void => {
    this.setWindowActive(false);
  };

  private readonly handleWindowFocus = (): void => {
    this.setWindowActive(!document.hidden);
  };

  private readonly handleVisibilityChange = (): void => {
    this.setWindowActive(!document.hidden && document.hasFocus());
  };

  private setWindowActive(active: boolean): void {
    this.audio.setVisible(active);
    if (this.activeWindow === active) return;

    this.activeWindow = active;
    this.controls.reset();
    this.previousTime = undefined;
    this.accumulatedMs = 0;
    if (!active && this.state.phase === "running") {
      this.publish(
        pauseGame(this.state, "Window lost focus. Resume when ready."),
      );
    }
    this.host.requestUpdate();
  }
}
