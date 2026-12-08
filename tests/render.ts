import { createRoot } from "@yukino.js/lit-jsx";
import type { TemplateResult } from "@yukino.js/lit-jsx";
import { afterEach } from "vitest";

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) root.unmount();
});

export function render(template: TemplateResult) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  root.render(template);
  return {
    container,
    rerender: (next: TemplateResult) => root.render(next),
  };
}
