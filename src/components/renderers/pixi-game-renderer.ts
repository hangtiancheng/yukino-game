import { Application } from "pixi.js";

import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from "@/constants";
import type { GameState } from "@/types";
import { collectRenderCells, getRenderCellKey } from "@/utils";
import type { RenderCell } from "@/utils";
import { drawRenderCell } from "./pixi-draw";
import { createGraphicsPool } from "./pixi-pool";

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

  const cells = createGraphicsPool<RenderCell>(app.stage);
  host.appendChild(app.canvas);
  return {
    paint(state): void {
      cells.sync(collectRenderCells(state), getRenderCellKey, drawRenderCell);
      app.render();
    },
    destroy(): void {
      cells.destroy();
      app.destroy(true, { children: true });
    },
  };
}
