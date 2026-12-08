import { createStore } from "jotai/vanilla";
import {
  atomWithStorage,
  createJSONStorage,
  unstable_withStorageValidator,
} from "jotai/vanilla/utils";

export const gameStore = createStore();

export type Theme = "system" | "light" | "dark";

const themeStorage = unstable_withStorageValidator<Theme>(
  (value): value is Theme =>
    value === "system" || value === "light" || value === "dark",
)(createJSONStorage<unknown>());
const booleanStorage = unstable_withStorageValidator<boolean>(
  (value): value is boolean => typeof value === "boolean",
)(createJSONStorage<unknown>());

export const themeAtom = atomWithStorage(
  "yukino-game-theme",
  "system" as Theme,
  themeStorage,
  { getOnInit: true },
);
export const effectsAtom = atomWithStorage(
  "yukino-game-effects",
  true,
  booleanStorage,
  { getOnInit: true },
);
export const musicAtom = atomWithStorage(
  "yukino-game-music",
  true,
  booleanStorage,
  { getOnInit: true },
);

export function applyTheme(): () => void {
  const system = matchMedia("(prefers-color-scheme: dark)");

  function update(): void {
    const theme = gameStore.get(themeAtom);
    const dark = theme === "dark" || (theme === "system" && system.matches);
    document.documentElement.dataset["theme"] = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#201612" : "#fff4eb");
  }

  const unsubscribe = gameStore.sub(themeAtom, update);
  system.addEventListener("change", update);
  update();
  return () => {
    unsubscribe();
    system.removeEventListener("change", update);
  };
}
