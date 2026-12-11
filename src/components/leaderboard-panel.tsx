import type { TemplateResult } from "@yukino.js/lit-jsx";
import { repeat } from "lit/directives/repeat.js";

import type { LeaderboardEntry } from "@/schema";
import { Icon } from "./ui";

export function LeaderboardPanel({
  entries,
}: {
  entries: LeaderboardEntry[];
}): TemplateResult {
  return (
    <section class="info-card leaderboard">
      <h2>
        <Icon name="trophy" /> Top scores
      </h2>
      {entries.length === 0 ? (
        <p class="leaderboard-empty">
          No runs recorded yet. Finish a run to set your first score.
        </p>
      ) : (
        <ol>
          {repeat(
            entries,
            (entry) => entry.id,
            (entry, index) => (
              <li>
                <span class="leaderboard-rank">{index + 1}</span>
                <span class="leaderboard-name">
                  {entry.playerName}
                  <small>
                    {entry.lines} lines · Lv {entry.level}
                  </small>
                </span>
                <wa-badge>{entry.difficulty}</wa-badge>
                <strong>{entry.score.toLocaleString("en-US")}</strong>
              </li>
            ),
          )}
        </ol>
      )}
    </section>
  );
}
