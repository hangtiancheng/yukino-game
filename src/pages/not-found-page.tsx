import type { TemplateResult } from "@yukino.js/lit-jsx";
import { Link } from "@yukino.js/lit-jsx/community";

import { GameMark } from "@/components/ui";

export function NotFoundPage(): TemplateResult {
  return (
    <main class="message-page">
      <section class="card">
        <GameMark />
        <h1>404</h1>
        <p>Route missing. This page is outside the game.</p>
        <Link className="btn mt-2 btn-primary" to="/">
          Return home
        </Link>
      </section>
    </main>
  );
}
