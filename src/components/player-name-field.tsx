import type { TemplateResult } from "@yukino.js/lit-jsx";

import { playerNameSchema } from "@/schema";
import type { PlayerName } from "@/schema";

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
    <div class="fieldset">
      <label class="fieldset-legend" htmlFor="player-name">
        Player name
      </label>
      <input
        class="input w-full input-primary"
        id="player-name"
        aria-describedby="player-name-hint"
        maxLength={16}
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
      <p id="player-name-hint" class="text-muted">
        {hint}
      </p>
    </div>
  );
}
