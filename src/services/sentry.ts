import { z } from "zod";

let initialization:
  Promise<typeof import("@yukino.js/sentry") | undefined> | undefined;

export function initializeSentry(): Promise<
  typeof import("@yukino.js/sentry") | undefined
> {
  return (initialization ??= bootstrapSentry());
}

export async function captureException(error: unknown): Promise<void> {
  const sentry = await initializeSentry();
  sentry?.traceError(error);
}

async function bootstrapSentry(): Promise<
  typeof import("@yukino.js/sentry") | undefined
> {
  if (!import.meta.env.DEV || typeof __DEV_SENTRY_DSN__ !== "string") {
    return undefined;
  }

  const sampleRate = z.coerce
    .number()
    .min(0)
    .max(1)
    .safeParse(import.meta.env["VITE_YUKINO_SENTRY_SAMPLE_RATE"] ?? 1);
  try {
    const sentry = await import("@yukino.js/sentry");
    sentry.init({
      dsn: __DEV_SENTRY_DSN__,
      projectId: "yukino-game",
      tracesSampleRate: sampleRate.success ? sampleRate.data : 1,
      beforeSend: (event) => ({
        ...event,
        payload: {
          ...event.payload,
          environment: import.meta.env.MODE,
          release: __APP_VERSION__,
        },
      }),
    });
    return sentry;
  } catch (error: unknown) {
    console.warn("Unable to initialize Yukino Sentry", error);
    return undefined;
  }
}
