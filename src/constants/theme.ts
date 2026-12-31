export const gameTheme = {
  cellStroke: 0x354372,
  ghostAlpha: 0.17,
  cells: {
    I: 0x38c6df,
    J: 0x7995ff,
    L: 0xffa359,
    O: 0xffca45,
    S: 0x45ce94,
    T: 0xb48afa,
    Z: 0xfb748a,
  },
} as const;

export function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
