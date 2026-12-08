import { createRoot } from "@yukino.js/lit-jsx";
import "@awesome.me/webawesome/dist/styles/themes/default.css";
import "./index.css";

import { AppRouter } from "./pages/router";
import { initializeSentry } from "./services";
import { applyTheme } from "./stores";

const container = document.getElementById("root");
if (!container) throw new Error("Game root element is missing.");
const root = createRoot(container);
const stopTheme = applyTheme();

void initializeSentry();
root.render(<AppRouter />);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopTheme();
    root.unmount();
  });
}
