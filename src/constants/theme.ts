export const gameTheme = {
  boardBackground: 0x1c1412,
  boardStroke: 0x5a3b30,
  cardBackground: 0x33231e,
  cellStroke: 0x281a16,
  ghostAlpha: 0.17,
  gridLine: 0x352520,
  labelText: 0xffd4bb,
  panelStroke: 0x56392e,
  cells: {
    I: 0x6bddcf,
    J: 0x9aaeff,
    L: 0xffa169,
    O: 0xffd971,
    S: 0xb6dc82,
    T: 0xcbabf9,
    Z: 0xff8584,
  },
} as const;

export function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
