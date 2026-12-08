import "@awesome.me/webawesome/dist/components/input/input.js";
import type { TemplateResult } from "@yukino.js/lit-jsx";

import { playerNameSchema } from "@/schema";
import type { PlayerName } from "@/schema";
import "./web-awesome";

interface PlayerNameFieldProps {
  playerName: PlayerName;
  onChange: (name: PlayerName) => void;
}

const hint = "1–16 letters, numbers, spaces, dashes, or underscores.";

export function PlayerNameField({
  playerName,
  onChange,
}: PlayerNameFieldProps): TemplateResult {
  return (
    <wa-input
      label="Player name"
      hint={hint}
      maxlength={16}
      value={playerName}
      onChange={({ currentTarget }) => {
        const parsed = playerNameSchema.safeParse(currentTarget.value);
        if (parsed.success) {
          currentTarget.value = parsed.data;
          onChange(parsed.data);
        } else {
          currentTarget.value = playerName;
        }
      }}
    />
  );
}
