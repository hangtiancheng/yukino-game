import type { Preview } from "@storybook/web-components-vite";
import "@awesome.me/webawesome/dist/styles/themes/default.css";
import "../src/index.css";

const preview: Preview = {
  parameters: {
    a11y: {
      test: "error",
      config: {
        rules: [{ id: "region", enabled: false }],
      },
    },
  },
};

export default preview;
