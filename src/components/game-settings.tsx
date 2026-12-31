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
import { Icon } from "./ui";

const themes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export function GameSettings({
  onClose,
}: {
  onClose: () => void;
}): TemplateResult {
  return (
    <dialog
      class="modal bg-base-200/65 backdrop-blur-xs dark:bg-black/50"
      aria-labelledby="settings-title"
      onClose={onClose}
    >
      <div class="modal-box">
        <form method="dialog" class="flex items-center justify-between">
          <h2 id="settings-title" class="text-xl font-semibold tracking-tight">
            Settings
          </h2>
          <button
            class="btn btn-square btn-ghost"
            type="submit"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </form>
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
          <fieldset class="fieldset">
            <legend class="fieldset-legend">Audio</legend>
            <div class="grid gap-2 sm:grid-cols-2">
              {[
                { label: "Sound effects", atom: effectsAtom },
                { label: "Music", atom: musicAtom },
              ].map(({ label, atom }) => (
                <label class="flex min-h-11 cursor-pointer items-center justify-between rounded-field border border-base-300 px-3 text-sm">
                  {label}
                  <input
                    type="checkbox"
                    role="switch"
                    class="toggle toggle-primary toggle-sm"
                    checked={gameStore.get(atom)}
                    onChange={({ currentTarget }) =>
                      gameStore.set(atom, currentTarget.checked)
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="submit" tabIndex={-1} aria-label="Dismiss" />
      </form>
    </dialog>
  );
}
