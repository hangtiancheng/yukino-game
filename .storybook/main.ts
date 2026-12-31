import type { StorybookConfig } from "@storybook/web-components-vite";
import type { PluginOption } from "vite";

function withoutPwa(plugin: PluginOption): PluginOption {
  if (Array.isArray(plugin)) return plugin.map(withoutPwa);
  if (plugin && "name" in plugin && plugin.name.startsWith("vite-plugin-pwa"))
    return false;
  return plugin;
}

const config: StorybookConfig = {
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/web-components-vite",
    options: {},
  },
  async viteFinal(config) {
    return {
      ...config,
      base: "./",
      plugins: config.plugins?.map(withoutPwa) ?? [],
    };
  },
  stories: ["./components/*.stories.tsx"],
};

export default config;
