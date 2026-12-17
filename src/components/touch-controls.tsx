import type { TemplateResult } from "@yukino.js/lit-jsx";

import type { GameControls } from "@/game/game-input";
import type { GameAction } from "@/types";
import type { GameInputControl } from "@/utils";

interface TouchControlsProps {
  controls: GameControls;
  onInteraction: () => void;
  onHold: () => void;
  onRestart: () => void;
}

export function TouchControls({
  controls,
  onInteraction,
  onHold,
  onRestart,
}: TouchControlsProps): TemplateResult {
  function direction(control: GameInputControl, label: string, glyph: string) {
    function onDown(event: PointerEvent): void {
      if (event.button !== 0 || !(event.currentTarget instanceof HTMLElement))
        return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      controls.holdPointer(event.pointerId, control);
      onHold();
    }
    function onRelease(event: PointerEvent): void {
      controls.releasePointer(event.pointerId);
    }
    return (
      <button
        class="btn"
        type="button"
        aria-label={label}
        onPointerDown={onDown}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        onLostPointerCapture={onRelease}
        onClick={(event: MouseEvent) => {
          if (event.detail !== 0) return;
          controls.holdPointer(-1, control);
          onHold();
          controls.releasePointer(-1);
        }}
      >
        {glyph}
      </button>
    );
  }

  function action(input: GameAction, label: string, text: string) {
    return (
      <button
        type="button"
        class={input === "hard-drop" ? "btn btn-primary" : "btn"}
        aria-label={label}
        onClick={() => {
          onInteraction();
          controls.press(input);
        }}
      >
        {text}
      </button>
    );
  }

  return (
    <div class="touch-controls" aria-label="Touch controls" role="group">
      {direction("left", "Left", "←")}
      {direction("softDrop", "Soft drop", "↓")}
      {direction("right", "Right", "→")}
      {action("hold", "Hold", "Hold")}
      {action("rotate-cw", "Spin", "Spin")}
      {action("hard-drop", "Drop", "Drop")}
      <button
        class="btn max-[375px]:hidden"
        type="button"
        aria-label="Restart run"
        onClick={onRestart}
      >
        ↺
      </button>
    </div>
  );
}
