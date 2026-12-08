import type { GameState } from "@/types";

export type GameAudioEvent =
  | "clear"
  | "drop"
  | "hold"
  | "level"
  | "lock"
  | "loss"
  | "move"
  | "pause"
  | "rotate"
  | "restart"
  | "resume"
  | "soft-drop"
  | "start"
  | "tetris";

export function getAudioEvent(
  previous: GameState,
  current: GameState,
): GameAudioEvent | null {
  if (current.phase === "lost" && previous.phase !== "lost") {
    return "loss";
  }
  if (current.phase === "paused" && previous.phase !== "paused") {
    return "pause";
  }
  if (current.phase === "ready" && previous.phase !== "ready") return "restart";
  if (previous.phase === "paused" && current.phase === "running")
    return "resume";
  if (previous.phase === "ready" && current.phase === "running") {
    return "start";
  }
  if (current.stats.level > previous.stats.level) {
    return "level";
  }
  if (current.stats.tetrises > previous.stats.tetrises) {
    return "tetris";
  }
  if (current.stats.lines > previous.stats.lines) {
    return "clear";
  }
  if (current.stats.hardDrops > previous.stats.hardDrops) {
    return "drop";
  }
  if (current.stats.holds > previous.stats.holds) {
    return "hold";
  }
  if (current.stats.piecesLocked > previous.stats.piecesLocked) {
    return "lock";
  }
  if (current.stats.rotates > previous.stats.rotates) {
    return "rotate";
  }
  if (current.stats.moves > previous.stats.moves) {
    return "move";
  }
  if (current.stats.score > previous.stats.score) return "soft-drop";
  return null;
}
