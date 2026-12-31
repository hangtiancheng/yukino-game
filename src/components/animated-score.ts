import { LitElement, customElement, property, state } from "@yukino.js/lit-jsx";
import type { PropertyValues } from "@yukino.js/lit-jsx";

@customElement("yukino-score")
export class AnimatedScore extends LitElement {
  @property({ attribute: false }) value = 0;
  @state() private displayed: number | undefined;
  private frame = 0;

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  protected override render(): string {
    return String(this.displayed ?? this.value).padStart(7, "0");
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("value")) return;
    cancelAnimationFrame(this.frame);
    const previous = changed.get("value");
    if (
      previous === undefined ||
      this.value <= previous ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      this.displayed = this.value;
      return;
    }
    const start = this.displayed ?? previous;
    const target = this.value;
    const startedAt = performance.now();
    const tick = (time: number): void => {
      const progress = Math.min(1, Math.max(0, (time - startedAt) / 260));
      this.displayed = Math.round(
        start + (target - start) * (1 - (1 - progress) ** 3),
      );
      if (progress < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    cancelAnimationFrame(this.frame);
    this.displayed = this.value;
  }
}
