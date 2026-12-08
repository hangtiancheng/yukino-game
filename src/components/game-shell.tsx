import { LitElement, customElement, property, state } from "@yukino.js/lit-jsx";
import type { PropertyValues, TemplateResult } from "@yukino.js/lit-jsx";
import { router } from "@yukino.js/lit-jsx/community";

import { getDifficultyOption } from "@/constants";
import { GameSession } from "@/game/game-session";
import {
  effectsAtom,
  gameStore,
  leaderboardAtom,
  rendererKindAtom,
  themeAtom,
} from "@/stores";
import { GameHeader, KeyboardHints } from "./game-header";
import { GameHud } from "./game-hud";
import { GameSettings } from "./game-settings";
import { GameStage } from "./game-stage";
import { LeaderboardPanel } from "./leaderboard-panel";
import { ScoringCard } from "./scoring-card";
import { TouchControls } from "./touch-controls";
import { Button } from "./ui";

@customElement("yukino-game")
export class GameShell extends LitElement {
  @property({ type: Boolean }) immersive = false;

  @state() private settingsOpen = false;
  @state() private fullscreenActive = false;
  private readonly session = new GameSession(this);

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.updateFullscreen();
    document.addEventListener("fullscreenchange", this.updateFullscreen);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("fullscreenchange", this.updateFullscreen);
    if (this.immersive && document.fullscreenElement)
      void document.exitFullscreen().catch(() => undefined);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.get("immersive") === undefined) return;
    if (!this.immersive && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    this.focusGame();
  }

  protected override render(): TemplateResult {
    const { difficulty, phase, stats } = this.session.state;
    const option = getDifficultyOption(difficulty);
    const entries = gameStore.get(leaderboardAtom);
    const hud = (
      <GameHud
        difficulty={difficulty}
        stats={stats}
        best={entries[0]?.score ?? 0}
      />
    );

    return (
      <div class={this.immersive ? "app-layout immersive" : "app-layout"}>
        <GameHeader
          immersive={this.immersive}
          effectsEnabled={gameStore.get(effectsAtom)}
          settingsOpen={this.settingsOpen}
          homeHref={router.createHref("/")}
          fullscreenHref={router.createHref("/fullscreen")}
          onHome={this.openHome}
          onFullscreen={this.openFullscreen}
          onSettings={this.openSettings}
          onToggleSound={this.toggleSound}
          onToggleTheme={this.toggleTheme}
        />
        <main class="main-content">
          <div class="play-layout">
            <div class="console">
              {this.immersive ? (
                <h1 class="sr-only">Yukino Game</h1>
              ) : (
                <div class="intro">
                  <h1>
                    <span>Yukino</span> <span>Game</span>
                  </h1>
                  <p>
                    Stack the falling blocks, clear rows, and beat your best
                    score.
                  </p>
                </div>
              )}
              {hud}
              {!this.immersive ? <KeyboardHints /> : null}
            </div>
            <div class="cabinet">
              <div class="cabinet-bar">
                <div class="cabinet-status">
                  <span
                    class={
                      phase === "running" ? "status-light live" : "status-light"
                    }
                    aria-hidden="true"
                  />
                  <span>
                    {phase === "running"
                      ? "In play"
                      : phase === "ready"
                        ? "Ready"
                        : phase === "paused"
                          ? "Paused"
                          : "Game over"}
                  </span>
                  <wa-badge className="difficulty-badge">
                    {option.label}
                  </wa-badge>
                </div>
                <div
                  class="cabinet-controls"
                  role="group"
                  aria-label="Game controls"
                >
                  {this.immersive ? (
                    <Button
                      className="cabinet-button"
                      icon={this.fullscreenActive ? "minimize" : "maximize"}
                      disabled={!document.fullscreenEnabled}
                      label={
                        this.fullscreenActive
                          ? "Exit browser fullscreen"
                          : "Browser fullscreen"
                      }
                      onClick={this.toggleFullscreen}
                    />
                  ) : null}
                  <Button
                    className={
                      phase === "paused"
                        ? "cabinet-button resume-button"
                        : "cabinet-button"
                    }
                    icon={phase === "paused" ? "play" : "pause"}
                    label={phase === "paused" ? "Resume game" : "Pause game"}
                    disabled={phase !== "running" && phase !== "paused"}
                    onClick={this.togglePause}
                  />
                  <Button
                    className="cabinet-button"
                    icon="reset"
                    label="Restart run"
                    onClick={this.restart}
                  />
                </div>
              </div>
              <GameStage
                session={this.session}
                rendererKind={gameStore.get(rendererKindAtom)}
              />
              {phase === "running" ? (
                <TouchControls
                  controls={this.session.controls}
                  onHold={this.session.advance}
                  onInteraction={this.session.audio.unlock}
                  onRestart={this.restart}
                />
              ) : null}
            </div>
          </div>
          {!this.immersive ? (
            <div class="info-layout">
              <LeaderboardPanel entries={entries} />
              <ScoringCard />
            </div>
          ) : null}
        </main>
        <GameSettings open={this.settingsOpen} onClose={this.closeSettings} />
      </div>
    );
  }

  private readonly openHome = (event: MouseEvent): void =>
    this.navigate(event, "/");
  private readonly openFullscreen = (event: MouseEvent): void =>
    this.navigate(event, "/fullscreen");

  private navigate(event: MouseEvent, path: string): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    if (router.getPath() !== path) router.navigate(path);
  }

  private readonly openSettings = (): void => {
    if (this.session.state.phase === "running") {
      this.session.controls.press("pause");
      this.session.advance();
    }
    this.settingsOpen = true;
  };

  private readonly closeSettings = (): void => {
    this.settingsOpen = false;
  };

  private readonly togglePause = (): void => {
    this.session.audio.unlock();
    this.session.controls.press("pause");
    this.focusGame();
  };

  private readonly restart = (): void => {
    this.session.audio.unlock();
    this.session.restart();
    this.focusGame();
  };

  private focusGame(): void {
    this.querySelector("yukino-stage")?.focusGame();
  }

  private readonly toggleTheme = (): void => {
    gameStore.set(
      themeAtom,
      document.documentElement.dataset["theme"] === "dark" ? "light" : "dark",
    );
  };

  private readonly toggleSound = (): void => {
    gameStore.set(effectsAtom, !gameStore.get(effectsAtom));
  };

  private readonly updateFullscreen = (): void => {
    this.fullscreenActive = Boolean(document.fullscreenElement);
  };

  private readonly toggleFullscreen = (): void => {
    if (this.fullscreenActive)
      void document.exitFullscreen().catch(() => undefined);
    else if (document.fullscreenEnabled)
      void document.documentElement.requestFullscreen().catch(() => undefined);
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "yukino-game": GameShell;
  }
}
