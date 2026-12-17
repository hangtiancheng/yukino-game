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
    <section class="info-card leaderboard card">
      <h2>
        <Icon name="trophy" /> Top scores
      </h2>
      {entries.length === 0 ? (
        <p class="max-w-[36ch]">
          No runs recorded yet. Finish a game to see your score here.
        </p>
      ) : (
        <ol class="list">
          {repeat(
            entries,
            (entry) => entry.id,
            (entry, index) => (
              <li class="list-row">
                <span class="leaderboard-rank">{index + 1}</span>
                <span class="leaderboard-name">
                  {entry.playerName}
                  <small>
                    {entry.lines} lines · Lv {entry.level}
                  </small>
                </span>
                <span class="badge badge-soft badge-sm capitalize badge-primary">
                  {entry.difficulty}
                </span>
                <strong>{entry.score.toLocaleString("en-US")}</strong>
              </li>
            ),
          )}
        </ol>
      )}
    </section>
  );
}
