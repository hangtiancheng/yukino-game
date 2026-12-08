import { LitElement, customElement, nothing } from "@yukino.js/lit-jsx";
import type { MaybeCompiledTemplateResult } from "@yukino.js/lit-jsx";
import { HistoryLocation, router } from "@yukino.js/lit-jsx/community";
import { isTemplateResult } from "lit/directive-helpers.js";

import { captureException } from "@/services";
import { FullscreenPage } from "./fullscreen-page";
import { HomePage } from "./home-page";
import { NotFoundPage } from "./not-found-page";
import { RouteErrorElement } from "./route-error-element";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

class GameLocation extends HistoryLocation {
  override getPath(): string {
    const path = super.getPath();
    if (!base) return path;
    if (path === base) return "/";
    return path.startsWith(`${base}/`) ? path.slice(base.length) : "/404";
  }

  override createHref(path: string, search?: string): string {
    return `${base}${super.createHref(path, search)}`;
  }

  override requestUrl(path: string, search?: string): string {
    return new URL(this.createHref(path, search), location.origin).href;
  }
}

@customElement("yukino-app")
export class AppRouter extends LitElement {
  private unsubscribe: (() => void) | undefined;

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribe = router.onChange(() => this.requestUpdate());
    router
      .use(new GameLocation())
      .configure([
        { path: "/", element: HomePage },
        { path: "/fullscreen", element: FullscreenPage },
        { path: "*", element: NotFoundPage },
      ])
      .start();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    router.stop();
  }

  protected override render(): MaybeCompiledTemplateResult | typeof nothing {
    try {
      const path = router.getPath();
      document.title =
        path === "/"
          ? "Yukino Game"
          : path === "/fullscreen"
            ? "Fullscreen · Yukino Game"
            : "404 · Yukino Game";
      const view = router.render();
      if (view == null) return nothing;
      if (!isTemplateResult(view))
        throw new TypeError("Expected a route template.");
      return view;
    } catch (error: unknown) {
      void captureException(error);
      return <RouteErrorElement />;
    }
  }
}
