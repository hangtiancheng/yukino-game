import { fireEvent, screen } from "@testing-library/dom";
import { describe, expect, it, vi } from "vitest";

import { TouchControls } from "@/components/touch-controls";
import { GameControls } from "@/game/game-input";
import { render } from "../render";

function setup() {
  const onRestart = vi.fn();
  const onHold = vi.fn();
  const controls = new GameControls(onRestart);
  render(
    <TouchControls
      controls={controls}
      onHold={onHold}
      onRestart={onRestart}
      onInteraction={() => undefined}
    />,
  );
  return { controls, onHold, onRestart };
}

describe("TouchControls", () => {
  it("sets held controls and clears them when a pointer is cancelled", () => {
    const { controls, onHold } = setup();
    const left = screen.getByRole("button", { name: "Left" });
    fireEvent.pointerDown(left, { pointerId: 1, button: 0 });
    expect(controls.takeInput().left).toBe(true);
    expect(onHold).toHaveBeenCalledOnce();
    fireEvent.pointerCancel(left, { pointerId: 1 });
    expect(controls.takeInput().left).toBe(false);
  });

  it("queues actions through native button activation", () => {
    const { controls, onRestart } = setup();
    for (const name of ["Spin", "Drop", "Restart run"]) {
      fireEvent.click(screen.getByRole("button", { name }));
    }
    expect(controls.takeInput().actions).toEqual(["rotate-cw", "hard-drop"]);
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
