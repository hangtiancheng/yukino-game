import type { TemplateResult } from "@yukino.js/lit-jsx";

interface Choice<Value extends string> {
  value: Value;
  label: string;
  detail?: string;
}

export function ChoiceGroup<Value extends string>({
  className = "",
  label,
  value,
  choices,
  onChange,
}: {
  className?: string;
  label: string;
  value: NoInfer<Value>;
  choices: readonly Choice<Value>[];
  onChange: (value: NoInfer<Value>) => void;
}): TemplateResult {
  return (
    <fieldset class={`choice-group fieldset ${className}`}>
      <legend class="fieldset-legend">{label}</legend>
      <div class="choice-options">
        {choices.map((choice) => (
          <label class="choice btn btn-ghost">
            <input
              class="absolute inset-0 size-full cursor-pointer opacity-0"
              type="radio"
              name={label}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
            />
            {choice.label}
            {choice.detail ? <small>{choice.detail}</small> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
