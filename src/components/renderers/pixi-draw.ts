import type { Graphics } from "pixi.js";

import { gameTheme } from "@/constants";
import type { RenderCell } from "@/utils";

const CELL_RADIUS = 3;

export function drawRenderCell(graphic: Graphics, cell: RenderCell): void {
  const color = gameTheme.cells[cell.type];
  const inset = Math.max(1, Math.round(cell.size * 0.06));
  const innerSize = cell.size - inset * 2;
  graphic.clear();
  if (cell.kind === "ghost") {
    graphic
      .roundRect(inset, inset, innerSize, innerSize, CELL_RADIUS)
      .fill({ alpha: gameTheme.ghostAlpha, color })
      .stroke({ alignment: 1, color, width: 2 });
    graphic.alpha = 1;
  } else {
    graphic
      .roundRect(inset, inset, innerSize, innerSize, CELL_RADIUS)
      .fill({ color })
      .stroke({
        alignment: 1,
        alpha: 0.2,
        color: gameTheme.cellStroke,
        width: 1,
      });
    graphic.alpha = cell.dimmed ? 0.45 : 1;
  }
  graphic.position.set(cell.x, cell.y);
}
