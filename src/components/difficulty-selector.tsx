import type { TemplateResult } from "@yukino.js/lit-jsx";

import { difficultyOptions } from "@/constants";
import type { Difficulty } from "@/schema";
import { ChoiceGroup } from "./choice-group";

interface DifficultySelectorProps {
  difficulty: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}

const choices = difficultyOptions.map(
  ({ difficulty, label, multiplier, startLevel }) => ({
    value: difficulty,
    label,
    detail: `×${multiplier} · Lv ${startLevel}`,
  }),
);

export function DifficultySelector({
  difficulty,
  onChange,
}: DifficultySelectorProps): TemplateResult {
  return (
    <ChoiceGroup
      className="difficulty-grid"
      label="Difficulty"
      value={difficulty}
      choices={choices}
      onChange={onChange}
    />
  );
}
