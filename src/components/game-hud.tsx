import type { TemplateResult } from "@yukino.js/lit-jsx";

import { LINES_PER_LEVEL } from "@/constants";
import type { Difficulty } from "@/schema";
import type { GameStats } from "@/types";
import { AnimatedScore } from "./animated-score";
import { Icon } from "./ui";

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

  const progress = stats.lines % LINES_PER_LEVEL;
  return (
    <section class="score-panel card" aria-label="Run statistics">
      <div class="score-primary stats">
        <div class="score-readout stat">
          <span class="stat-title">Score</span>
          <strong class="stat-value">
            <AnimatedScore value={stats.score} />
          </strong>
        </div>
        <div class="score-best stat">
          <span class="stat-title">
            <Icon name="crown" /> Best
          </span>
          <strong class="stat-value">{best.toLocaleString("en-US")}</strong>
        </div>
      </div>
      <div class="score-metrics stats">
        <HudItem label="Lines" value={stats.lines} />
        <HudItem label="Level" value={stats.level} />
        <HudItem label="Time" value={`${minutes}:${seconds}`} />
      </div>
      <div class="level-progress">
        <div class="flex justify-between">
          <span>Next level</span>
          <span>
            {progress} / {LINES_PER_LEVEL} lines
          </span>
        </div>
        <progress
          class="progress h-1.5 w-full progress-primary"
          aria-label="Lines toward next level"
          value={progress}
          max={LINES_PER_LEVEL}
        />
      </div>
      <span class="sr-only">Difficulty {difficulty}</span>
    </section>
  );
}

function HudItem({ label, value }: { label: string; value: number | string }) {
  return (
    <div class="hud-item stat">
      <span class="stat-title">{label}</span>
      <strong class="stat-value">{value}</strong>
    </div>
  );
}
