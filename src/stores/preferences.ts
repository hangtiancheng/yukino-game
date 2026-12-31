import { createStore } from "jotai/vanilla";
import { z } from "zod";
import { storedAtom } from "./storage";

export const gameStore = createStore();
const themeSchema = z.enum(["system", "light", "dark"]);
export type Theme = z.infer<typeof themeSchema>;
export const themeAtom = storedAtom<Theme>(
  "yukino-game-theme",
  "system",
  themeSchema,
);
export const effectsAtom = storedAtom("yukino-game-effects", true, z.boolean());
export const musicAtom = storedAtom("yukino-game-music", true, z.boolean());

export function applyTheme(): () => void {
  const system = matchMedia("(prefers-color-scheme: dark)");

  function update(): void {
    const theme = gameStore.get(themeAtom);
    const dark = theme === "dark" || (theme === "system" && system.matches);
    document.documentElement.dataset["theme"] = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#101117" : "#f6f7fb");
  }

  const unsubscribe = gameStore.sub(themeAtom, update);
  system.addEventListener("change", update);
  update();
  return () => {
    unsubscribe();
    system.removeEventListener("change", update);
  };
}
