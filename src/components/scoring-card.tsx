import type { TemplateResult } from "@yukino.js/lit-jsx";

import { Icon } from "./ui";

const scoringRows: readonly (readonly [string, string])[] = [
  ["Single", "100 × level"],
  ["Double", "300 × level"],
  ["Triple", "500 × level"],
  ["TETRIS", "800 × level"],
  ["Back-to-back TETRIS", "×1.5"],
  ["Combo", "50 × streak × level"],
  ["Soft drop", "1 per cell"],
  ["Hard drop", "2 per cell"],
];

export function ScoringCard(): TemplateResult {
  return (
    <section class="info-card">
      <h2>
        <Icon name="scoring" /> Scoring
      </h2>
      <p>Difficulty multiplies line awards. Level rises every 10 lines.</p>
      <table class="scoring-table">
        <tbody>
          {scoringRows.map(([name, value]) => (
            <tr>
              <th scope="row">{name}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
