import "@testing-library/jest-dom/vitest";

import { afterEach } from "vitest";

afterEach(() => {
  document.body.replaceChildren();
});

// jsdom exposes ElementInternals without the form-associated methods.
if (typeof ElementInternals.prototype.setValidity !== "function") {
  Object.defineProperties(ElementInternals.prototype, {
    setFormValue: { value: () => undefined },
    setValidity: { value: () => undefined },
    validity: { get: () => ({ valid: true }) },
  });
}
