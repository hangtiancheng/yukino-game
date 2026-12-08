import { z } from "zod";

const endpointSchema = z
  .string()
  .trim()
  .refine((endpoint) => {
    if (endpoint.startsWith("/") && !endpoint.startsWith("//")) return true;
    return /^https?:\/\//i.test(endpoint) && URL.canParse(endpoint);
  });
const rateSchema = z.coerce.number().min(0).max(1);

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
  const endpoint = import.meta.env["VITE_YUKINO_SENTRY_DSN"];
  if (!endpoint) return undefined;

  const dsn = endpointSchema.safeParse(endpoint);
  if (!dsn.success) {
    console.warn("Invalid VITE_YUKINO_SENTRY_DSN");
    return undefined;
  }

  const sampleRate = rateSchema.safeParse(
    import.meta.env["VITE_YUKINO_SENTRY_SAMPLE_RATE"] ?? 1,
  );
  try {
    const sentry = await import("@yukino.js/sentry");
    sentry.init({
      dsn: dsn.data,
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
