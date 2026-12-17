import type { TemplateResult } from "@yukino.js/lit-jsx";
import { router } from "@yukino.js/lit-jsx/community";

export function RouteErrorElement(): TemplateResult {
  return (
    <main class="message-page">
      <section class="card">
        <h1>Game interrupted</h1>
        <p>Reload the game to try again.</p>
        <a class="btn mt-2 btn-primary" href={router.createHref("/")}>
          Return home
        </a>
      </section>
    </main>
  );
}
