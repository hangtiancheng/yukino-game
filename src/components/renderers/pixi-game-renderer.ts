import { Application, Container } from "pixi.js";

import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from "@/constants";
import type { GameState } from "@/types";
import { destroyPixiScene, renderPixiScene } from "./pixi-scene";

export interface PixiRenderer {
  paint: (state: GameState) => void;
  destroy: () => void;
}

export async function createPixiRenderer(
  host: HTMLElement,
  signal: AbortSignal,
): Promise<PixiRenderer | undefined> {
  const app = new Application();
  await app.init({
    antialias: true,
    autoDensity: true,
    autoStart: false,
    backgroundAlpha: 0,
    height: VIEWPORT_HEIGHT,
    preference: "webgl",
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    width: VIEWPORT_WIDTH,
  });
  if (signal.aborted) {
    app.destroy(true, { children: true });
    return undefined;
  }

  const scene = new Container();
  app.stage.addChild(scene);
  host.appendChild(app.canvas);
  return {
    paint(state): void {
      renderPixiScene(scene, state);
      app.render();
    },
    destroy(): void {
      destroyPixiScene(scene);
      app.destroy(true, { children: true });
    },
  };
}
