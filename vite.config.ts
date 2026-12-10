import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

import packageJson from "./package.json" with { type: "json" };
import { resolve } from "path";

const releaseId = `${packageJson.name}@${packageJson.version}`;

export default defineConfig(async ({ command, isPreview, mode }) => {
  const base = command === "build" || isPreview ? "/yukino-game/" : "/";
  const isDevelopmentServer =
    command === "serve" &&
    !isPreview &&
    mode === "development" &&
    process.env.NODE_ENV !== "production";
  const sentryDsn = isDevelopmentServer ? "/sentry" : null;
  const sentry = sentryDsn
    ? (await import("@yukino.js/sentry/vite")).sentryPlugin({ dsn: sentryDsn })
    : undefined;

  return {
    base,
    define: {
      __APP_VERSION__: JSON.stringify(releaseId),
      __DEV_SENTRY_DSN__: JSON.stringify(sentryDsn),
    },
    plugins: [
      sentry,
      tailwindcss(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: [
          "h-icon.svg",
          "h-mark.svg",
          "h-icon.png",
          "h-mark.png",
          "favicon.ico",
          "apple-touch-icon-180x180.png",
        ],
        manifest: {
          name: "Yukino Game",
          short_name: "Yukino Game",
          description: "A falling-block game with keyboard and touch controls.",
          theme_color: "#fff4eb",
          background_color: "#fff4eb",
          display: "standalone",
          scope: base,
          start_url: base,
          icons: [
            {
              src: "pwa-64x64.png",
              sizes: "64x64",
              type: "image/png",
            },
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: "maskable-icon-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
          navigateFallback: `${base}index.html`,
          runtimeCaching: [
            {
              urlPattern: /\.mp3$/i,
              handler: "CacheFirst",
              options: {
                cacheName: "bgm-cache",
                expiration: {
                  maxEntries: 4,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
                rangeRequests: true,
              },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "src"),
      },
    },
  };
});
