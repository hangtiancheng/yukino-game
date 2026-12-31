import type { TemplateResult } from "@yukino.js/lit-jsx";

import type { GamePhase } from "@/types";
import { Button, Icon } from "./ui";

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
  lost: "Game over",
};
const actions = { ready: "Start game", paused: "Resume", lost: "Play again" };

export function TransitionOverlay({
  phase,
  message,
  onStart,
  onResume,
}: TransitionOverlayProps): TemplateResult {
  return (
    <section
      class="transition-overlay"
      data-phase={phase}
      aria-label={titles[phase]}
    >
      <div class="transition-card">
        {phase !== "ready" && (
          <span class="transition-symbol">
            <Icon name={phase === "paused" ? "pause" : "reset"} />
          </span>
        )}
        <h2>{titles[phase]}</h2>
        <p role="status">
          {phase === "ready" ? "Clear full rows to score." : message}
        </p>
        <Button
          className="btn-primary"
          icon="play"
          onClick={phase === "paused" ? onResume : onStart}
        >
          {actions[phase]}
        </Button>
      </div>
    </section>
  );
}
