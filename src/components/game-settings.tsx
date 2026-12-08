import "@awesome.me/webawesome/dist/components/dialog/dialog.js";
import "@awesome.me/webawesome/dist/components/switch/switch.js";
import type {} from "@awesome.me/webawesome/dist/events/after-hide.js";
import type { TemplateResult } from "@yukino.js/lit-jsx";

import {
  difficultyAtom,
  effectsAtom,
  gameStore,
  musicAtom,
  playerNameAtom,
  rendererKindAtom,
  themeAtom,
} from "@/stores";
import { ChoiceGroup } from "./choice-group";
import { DifficultySelector } from "./difficulty-selector";
import { PlayerNameField } from "./player-name-field";
import { RendererSelector } from "./renderer-selector";
import "./web-awesome";

const themes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export function GameSettings({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): TemplateResult {
  return (
    <wa-dialog
      className="settings-dialog"
      label="Settings"
      open={open}
      onWa-after-hide={onClose}
    >
      <div class="settings-content">
        <DifficultySelector
          difficulty={gameStore.get(difficultyAtom)}
          onChange={(value) => gameStore.set(difficultyAtom, value)}
        />
        <div class="settings-choices">
          <RendererSelector
            selectedRenderer={gameStore.get(rendererKindAtom)}
            onChange={(value) => gameStore.set(rendererKindAtom, value)}
          />
          <ChoiceGroup
            label="Appearance"
            value={gameStore.get(themeAtom)}
            choices={themes}
            onChange={(theme) => gameStore.set(themeAtom, theme)}
          />
        </div>
        <PlayerNameField
          playerName={gameStore.get(playerNameAtom)}
          onChange={(name) => gameStore.set(playerNameAtom, name)}
        />
        <fieldset class="settings-group settings-audio">
          <legend>Audio</legend>
          <div class="settings-audio-options">
            <wa-switch
              checked={gameStore.get(effectsAtom)}
              onChange={({ currentTarget }) =>
                gameStore.set(effectsAtom, currentTarget.checked)
              }
            >
              Sound effects
            </wa-switch>
            <wa-switch
              checked={gameStore.get(musicAtom)}
              onChange={({ currentTarget }) =>
                gameStore.set(musicAtom, currentTarget.checked)
              }
            >
              Music
            </wa-switch>
          </div>
        </fieldset>
      </div>
    </wa-dialog>
  );
}
