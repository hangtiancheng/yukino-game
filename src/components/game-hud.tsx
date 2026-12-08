import type { TemplateResult } from "@yukino.js/lit-jsx";

import type { Difficulty } from "@/schema";
import type { GameStats } from "@/types";
import { AnimatedScore } from "./animated-score";

interface GameHudProps {
  difficulty: Difficulty;
  stats: GameStats;
  best?: number;
}

export function GameHud({
  difficulty,
  stats,
  best = 0,
}: GameHudProps): TemplateResult {
  const elapsedSeconds = Math.floor(stats.elapsedMs / 1000);
  const minutes = Math.floor(elapsedSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (elapsedSeconds % 60).toString().padStart(2, "0");

  return (
    <section class="score-panel" aria-label="Run statistics">
      <div class="score-primary">
        <div class="score-readout">
          <span>Score</span>
          <strong>
            <AnimatedScore value={stats.score} />
          </strong>
        </div>
        <div class="score-best">
          <span>Best</span>
          <strong>{best.toLocaleString("en-US")}</strong>
        </div>
      </div>
      <div class="score-metrics">
        <HudItem label="Lines" value={stats.lines} />
        <HudItem label="Level" value={stats.level} />
        <HudItem label="Time" value={`${minutes}:${seconds}`} />
      </div>
      <span class="sr-only">Difficulty {difficulty}</span>
    </section>
  );
}

function HudItem({ label, value }: { label: string; value: number | string }) {
  return (
    <div class="hud-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
