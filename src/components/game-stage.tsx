import { LitElement, customElement, property, state } from "@yukino.js/lit-jsx";
import type { PropertyValues, TemplateResult } from "@yukino.js/lit-jsx";

import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from "@/constants";
import type { GameSession } from "@/game/game-session";
import { captureException } from "@/services";
import type { GameRendererKind, GameState } from "@/types";
import { IDLE_MESSAGE, createInitialGameState } from "@/utils";
import { DomGameRenderer } from "./renderers/dom-game-renderer";
import type { PixiRenderer } from "./renderers/pixi-game-renderer";
import { TransitionOverlay } from "./transition-overlay";

let nextStageId = 0;

@customElement("yukino-stage")
export class GameStage extends LitElement {
  @property({ attribute: false }) session?: GameSession;
  @property({ attribute: false }) rendererKind: GameRendererKind = "dom";

  @state() private snapshot = createInitialGameState();
  @state() private pixiStatus: "loading" | "ready" | "failed" = "loading";

  private readonly descriptionId = `game-keys-${++nextStageId}`;
  private observer: ResizeObserver | undefined;
  private unsubscribe: (() => void) | undefined;
  private pixi: PixiRenderer | undefined;
  private pixiLoad: AbortController | undefined;

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.pixiStatus = "loading";
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
    this.disposePixi();
  }

  focusGame(): void {
    this.querySelector<HTMLElement>(".game-stage")?.focus({
      preventScroll: true,
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.session && (changed.has("session") || !this.unsubscribe)) {
      this.unsubscribe?.();
      this.snapshot = this.session.state;
      this.unsubscribe = this.session.subscribe(this.receiveSnapshot);
    }
    if (changed.has("rendererKind")) {
      this.disposePixi();
      this.pixiStatus = "loading";
    }
  }

  protected override firstUpdated(): void {
    if (!matchMedia("(pointer: coarse)").matches) this.focusGame();
  }

  protected override updated(): void {
    if (!this.observer) {
      const frame = this.querySelector<HTMLElement>(".game-stage");
      if (frame) {
        const resize = () =>
          frame.style.setProperty(
            "--scene-scale",
            String(frame.clientWidth / VIEWPORT_WIDTH),
          );
        resize();
        this.observer = new ResizeObserver(resize);
        this.observer.observe(frame);
      }
    }
    if (this.rendererKind === "pixi") {
      if (this.pixi) this.paintPixi();
      else if (!this.pixiLoad && this.pixiStatus !== "failed")
        void this.loadPixi();
    }
  }

  protected override render(): TemplateResult {
    const sceneStyle = {
      "--scene-width": `${VIEWPORT_WIDTH}px`,
      "--scene-height": `${VIEWPORT_HEIGHT}px`,
    };
    return (
      <div
        class="game-stage"
        role="application"
        aria-label="Yukino Game game stage"
        aria-describedby={this.descriptionId}
        tabIndex={0}
        onKeyDown={this.handleKeyDown}
        onFocusOut={this.handleFocusOut}
        onPointerDown={this.focusBoardOnPointer}
      >
        <p id={this.descriptionId} class="sr-only">
          Arrow keys or A and D move. Up, W or X rotates clockwise. Z rotates
          counterclockwise. Down or S soft drops. Space hard drops. C or Shift
          holds. P or Escape pauses. R restarts.
        </p>
        <div class="stage-scene" style={sceneStyle} aria-hidden="true">
          {this.rendererKind === "pixi" ? <div class="pixi-surface" /> : null}
          {this.rendererKind === "dom" || this.pixiStatus !== "ready" ? (
            <DomGameRenderer state={this.snapshot} />
          ) : null}
        </div>
        {this.rendererKind === "pixi" && this.pixiStatus !== "ready" ? (
          <span class="renderer-status" role="status">
            {this.pixiStatus === "failed"
              ? "Pixi unavailable · using DOM"
              : "Loading Pixi renderer…"}
          </span>
        ) : null}
        {this.snapshot.phase === "running" ? (
          <p class="running-message" role="status">
            {this.snapshot.message === IDLE_MESSAGE
              ? ""
              : this.snapshot.message}
          </p>
        ) : (
          <TransitionOverlay
            phase={this.snapshot.phase}
            message={this.snapshot.message}
            onStart={this.startGame}
            onResume={this.resumeGame}
          />
        )}
      </div>
    );
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.session?.windowActive) return;
    if (
      event
        .composedPath()
        .some(
          (node) =>
            node instanceof HTMLElement && node.localName === "wa-button",
        ) &&
      (event.code === "Space" || event.code === "Enter")
    )
      return;
    if (this.session.controls.keyDown(event)) {
      this.session.audio.unlock();
      if (this.snapshot.phase === "ready") this.session.advance();
    }
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (
      !(event.relatedTarget instanceof Node) ||
      !this.contains(event.relatedTarget)
    ) {
      this.session?.controls.releaseKeys();
    }
  };

  private readonly focusBoardOnPointer = (event: PointerEvent): void => {
    if (
      !event
        .composedPath()
        .some(
          (node) =>
            node instanceof HTMLElement && node.localName === "wa-button",
        )
    )
      this.focusGame();
  };

  private readonly startGame = (): void => {
    this.session?.start();
    this.focusGame();
  };

  private readonly resumeGame = (): void => {
    if (!this.session) return;
    this.session.audio.unlock();
    this.session.controls.press("pause");
    this.focusGame();
  };

  private readonly receiveSnapshot = (next: GameState): void => {
    const previous = this.snapshot;
    if (
      next.phase !== previous.phase ||
      next.message !== previous.message ||
      next.board !== previous.board ||
      next.active !== previous.active ||
      next.ghostY !== previous.ghostY ||
      next.hold !== previous.hold ||
      next.holdUsed !== previous.holdUsed ||
      next.nextQueue !== previous.nextQueue
    )
      this.snapshot = next;
  };

  private async loadPixi(): Promise<void> {
    const host = this.querySelector<HTMLElement>(".pixi-surface");
    if (!host) return;
    const load = new AbortController();
    this.pixiLoad = load;
    try {
      const { createPixiRenderer } =
        await import("./renderers/pixi-game-renderer");
      if (load.signal.aborted) return;
      const pixi = await createPixiRenderer(host, load.signal);
      if (!pixi) return;
      if (load.signal.aborted) {
        pixi.destroy();
        return;
      }
      this.pixi = pixi;
      this.pixiStatus = "ready";
    } catch (error: unknown) {
      if (!load.signal.aborted) this.handlePixiFailure(error);
    }
  }

  private paintPixi(): void {
    try {
      this.pixi?.paint(this.snapshot);
    } catch (error: unknown) {
      this.handlePixiFailure(error);
    }
  }

  private handlePixiFailure(error: unknown): void {
    this.disposePixi();
    this.pixiStatus = "failed";
    void captureException(error);
  }

  private disposePixi(): void {
    this.pixiLoad?.abort();
    this.pixiLoad = undefined;
    this.pixi?.destroy();
    this.pixi = undefined;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "yukino-stage": GameStage;
  }
}
