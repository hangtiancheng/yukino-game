export const gameTheme = {
  boardBackground: 0x10111d,
  boardStroke: 0x42455e,
  cardBackground: 0x252739,
  cellStroke: 0x151623,
  ghostAlpha: 0.17,
  gridLine: 0x232538,
  labelText: 0xd4d6e7,
  panelStroke: 0x3a3d53,
  cells: {
    I: 0x53d5e8,
    J: 0x7995ff,
    L: 0xffa359,
    O: 0xffda64,
    S: 0x63db9c,
    T: 0xb48afa,
    Z: 0xfb748a,
  },
} as const;

export function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
