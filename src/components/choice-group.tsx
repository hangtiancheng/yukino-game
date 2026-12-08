import "@awesome.me/webawesome/dist/components/radio-group/radio-group.js";
import type { TemplateResult } from "@yukino.js/lit-jsx";
import "./web-awesome";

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
    <wa-radio-group
      className={`choice-group ${className}`.trimEnd()}
      label={label}
      value={value}
      onChange={({ currentTarget }) => {
        const choice = choices.find(
          (option) => option.value === currentTarget.value,
        );
        if (choice) onChange(choice.value);
      }}
    >
      {choices.map(({ value, label, detail }) => (
        <wa-radio appearance="button" value={value}>
          {label}
          {detail ? <small>{detail}</small> : null}
        </wa-radio>
      ))}
    </wa-radio-group>
  );
}
