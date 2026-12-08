import type { TemplateResult } from "@yukino.js/lit-jsx";

import type { GamePhase } from "@/types";
import { Button } from "./ui";

type TransitionPhase = Exclude<GamePhase, "running">;

interface TransitionOverlayProps {
  phase: TransitionPhase;
  message: string;
  onStart: () => void;
  onResume: () => void;
}

const titles = {
  ready: "Ready to stack?",
  paused: "Paused",
  lost: "Game Over",
};
const actions = { ready: "Start game", paused: "Resume", lost: "Play again" };

export function TransitionOverlay({
  phase,
  message,
  onStart,
  onResume,
}: TransitionOverlayProps): TemplateResult {
  return (
    <section class="transition-overlay" aria-label={titles[phase]}>
      <div class="transition-card">
        <h2>{titles[phase]}</h2>
        <p role="status">
          {phase === "ready" ? "Clear full rows to score." : message}
        </p>
        <Button
          className="primary"
          icon="play"
          onClick={phase === "paused" ? onResume : onStart}
        >
          {actions[phase]}
        </Button>
      </div>
    </section>
  );
}
