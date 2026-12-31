import { MIN_GRAVITY_MS } from "@/constants";

export function getGravityDelayMs(level: number): number {
  const safeLevel = Math.max(level, 1);
  const delaySeconds = Math.pow(
    Math.max(0, 0.8 - (safeLevel - 1) * 0.007),
    safeLevel - 1,
  );
  return Math.max(delaySeconds * 1_000, MIN_GRAVITY_MS);
}
