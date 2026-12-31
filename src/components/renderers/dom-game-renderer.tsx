import type { TemplateResult } from "@yukino.js/lit-jsx";

import { repeat } from "lit/directives/repeat.js";

import {
  BOARD_HEIGHT,
  BOARD_ORIGIN_X,
  BOARD_ORIGIN_Y,
  BOARD_WIDTH,
  CELL_SIZE,
  HOLD_BOX,
  HOLD_LABEL_POSITION,
  NEXT_BOX,
  NEXT_BOX_STEP,
  NEXT_LABEL_POSITION,
  NEXT_QUEUE_SIZE,
  cssColor,
  gameTheme,
} from "@/constants";
import type { StageBox, StagePoint } from "@/constants";
import type { GameState } from "@/types";
import { collectRenderCells } from "@/utils";
import type { RenderCell } from "@/utils";

const px = (value: number): string => `${value}px`;
const gridStyle = {
  "--cell-size": px(CELL_SIZE),
  "--height": px(BOARD_HEIGHT),
  "--width": px(BOARD_WIDTH),
  "--x": px(BOARD_ORIGIN_X),
  "--y": px(BOARD_ORIGIN_Y),
};
const backingStyle = {
  "--height": px(BOARD_HEIGHT + 20),
  "--width": px(BOARD_WIDTH + 20),
  "--x": px(BOARD_ORIGIN_X - 10),
  "--y": px(BOARD_ORIGIN_Y - 10),
};

// The transparent Pixi canvas and DOM cells share the same themed frame.
export function StageFrame(): TemplateResult {
  return (
    <>
      <div
        class="board-backing rounded-[14px] border border-base-300 bg-base-100 shadow-xs dark:bg-[#10111d]"
        style={backingStyle}
      />
      <div class="board-grid" style={gridStyle} />
      <PanelGroup
        box={HOLD_BOX}
        count={1}
        label="Hold"
        position={HOLD_LABEL_POSITION}
      />
      <PanelGroup
        box={NEXT_BOX}
        count={NEXT_QUEUE_SIZE}
        label="Next"
        position={NEXT_LABEL_POSITION}
      />
    </>
  );
}

export function DomGameRenderer({
  state,
}: {
  state: GameState;
}): TemplateResult {
  return (
    <div class="dom-renderer">
      {repeat(
        collectRenderCells(state),
        (cell) => cell.key,
        (cell) => (
          <BoardCell cell={cell} />
        ),
      )}
    </div>
  );
}

function BoardCell({ cell }: { cell: RenderCell }) {
  const inset = Math.max(1, Math.round(cell.size * 0.06));
  const size = px(cell.size - inset * 2);
  const color = cssColor(gameTheme.cells[cell.type]);
  return (
    <div
      class={cell.kind === "ghost" ? "board-cell ghost-cell" : "board-cell"}
      style={{
        "--cell-color": color,
        "--ghost-opacity": `${gameTheme.ghostAlpha * 100}%`,
        "--cell-stroke": cssColor(gameTheme.cellStroke),
        "--cell-opacity": cell.dimmed ? "0.45" : "1",
        "--height": size,
        "--width": size,
        "--x": px(cell.x + inset),
        "--y": px(cell.y + inset),
      }}
    />
  );
}

function PanelGroup({
  box,
  count,
  label,
  position,
}: {
  box: StageBox;
  count: number;
  label: string;
  position: StagePoint;
}) {
  return (
    <div class="preview-group">
      <span
        class="preview-label text-[max(16px,calc(11px/var(--scene-scale,1)))] leading-none font-semibold text-muted"
        style={{
          "--x": px(position.x),
          "--y": px(position.y),
        }}
      >
        {label}
      </span>
      {Array.from({ length: count }, (_, index) => (
        <div
          class="preview-box rounded-[10px] border border-base-300 bg-base-100 dark:bg-[#252739]"
          style={{
            "--height": px(box.height),
            "--width": px(box.width),
            "--x": px(box.x),
            "--y": px(box.y + index * NEXT_BOX_STEP),
          }}
        />
      ))}
    </div>
  );
}
