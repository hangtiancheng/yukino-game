import type { TemplateResult } from "@yukino.js/lit-jsx";

import type { GameRendererKind } from "@/types";
import { ChoiceGroup } from "./choice-group";

interface RendererSelectorProps {
  selectedRenderer: GameRendererKind;
  onChange: (rendererKind: GameRendererKind) => void;
}

const choices = [
  { value: "dom", label: "DOM" },
  { value: "pixi", label: "Pixi" },
] as const;

export function RendererSelector({
  selectedRenderer,
  onChange,
}: RendererSelectorProps): TemplateResult {
  return (
    <ChoiceGroup
      label="Renderer"
      value={selectedRenderer}
      choices={choices}
      onChange={onChange}
    />
  );
}
