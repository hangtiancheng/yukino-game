export const gameTheme = {
  boardBackground: 0x0e1628,
  boardStroke: 0x4d6084,
  cardBackground: 0x202d48,
  cellStroke: 0x18243d,
  ghostAlpha: 0.17,
  gridLine: 0x25344e,
  labelText: 0xc5d0e9,
  panelStroke: 0x405273,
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
