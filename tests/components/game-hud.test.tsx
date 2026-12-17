import { screen } from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AnimatedScore } from "@/components/animated-score";
import { GameHud } from "@/components/game-hud";
import { createInitialGameState } from "@/utils";
import { render } from "../render";

function hud(score: number) {
  const stats = createInitialGameState().stats;
  return (
    <GameHud
      difficulty="medium"
      stats={{ ...stats, score, lines: 2, elapsedMs: 12_500 }}
    />
  );
}

afterEach(() => vi.useRealTimers());

describe("GameHud", () => {
  it("shows the score, lines, level, elapsed time, and difficulty", async () => {
    render(hud(100));
    expect(await screen.findByText("0000100")).toBeInTheDocument();
    expect(screen.getByText("Lines")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Level")).toBeInTheDocument();
    expect(screen.getByText("00:12")).toBeInTheDocument();
    expect(screen.getByText("Difficulty medium")).toBeInTheDocument();
    const progress = screen.getByRole("progressbar", {
      name: "Lines toward next level",
    });
    expect(progress).toHaveValue(2);
    expect(progress).toHaveProperty("max", 10);
  });

  it("counts up after scoring and snaps to zero on restart", async () => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
    const { container, rerender } = render(hud(100));
    const score = container.querySelector<AnimatedScore>("yukino-score")!;
    await score.updateComplete;
    expect(score).toHaveTextContent("0000100");
    rerender(hud(350));
    await score.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    expect(Number(score.textContent)).toBeGreaterThan(100);
    expect(Number(score.textContent)).toBeLessThan(350);
    await vi.advanceTimersByTimeAsync(200);
    expect(score).toHaveTextContent("0000350");
    rerender(hud(0));
    await score.updateComplete;
    expect(score).toHaveTextContent("0000000");
  });
});
