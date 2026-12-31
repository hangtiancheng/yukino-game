import { storedAtom } from "./storage";
import {
  difficultySchema,
  gameRendererKindSchema,
  leaderboardSchema,
  playerNameSchema,
} from "@/schema";
import type { Difficulty, LeaderboardEntry } from "@/schema";

export const leaderboardAtom = storedAtom<LeaderboardEntry[]>(
  "yukino-game-leaderboard",
  [],
  leaderboardSchema,
);
export const difficultyAtom = storedAtom(
  "yukino-game-difficulty",
  "medium",
  difficultySchema,
);
export const rendererKindAtom = storedAtom(
  "yukino-game-renderer",
  "dom",
  gameRendererKindSchema,
);
export const playerNameAtom = storedAtom(
  "yukino-game-player-name",
  "Stacker",
  playerNameSchema,
);

export function createLeaderboardEntry(
  playerName: string,
  score: number,
  lines: number,
  level: number,
  difficulty: Difficulty,
): LeaderboardEntry {
  const createdAt = new Date().toISOString();
  const safePlayerName = playerNameSchema.parse(playerName);
  return {
    createdAt,
    difficulty,
    id: `${createdAt}-${score}-${lines}`,
    level,
    lines,
    playerName: safePlayerName,
    score,
  };
}

export function insertLeaderboardEntry(
  entries: LeaderboardEntry[],
  entry: LeaderboardEntry,
): LeaderboardEntry[] {
  const nextEntries = [...entries, entry];
  nextEntries.sort(
    (first, second): number =>
      second.score - first.score || second.lines - first.lines,
  );
  return nextEntries.slice(0, 10);
}
