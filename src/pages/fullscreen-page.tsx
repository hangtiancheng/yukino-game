import type { TemplateResult } from "@yukino.js/lit-jsx";

import { GameShell } from "@/components/game-shell";

export function FullscreenPage(): TemplateResult {
  return <GameShell immersive />;
}
