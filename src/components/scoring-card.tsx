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
    <details class="info-card scoring collapse-arrow collapse">
      <summary class="collapse-title">
        <h2>
          <Icon name="scoring" /> Scoring
        </h2>
        <p>
          Each level takes 10 lines. Higher difficulties award more points per
          clear.
        </p>
      </summary>
      <div class="collapse-content">
        <table class="scoring-table table table-sm">
          <tbody>
            {scoringRows.map(([name, value]) => (
              <tr>
                <th scope="row">{name}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
