import { atomWithStorage } from "jotai/vanilla/utils";
import type { ZodType } from "zod";

export function storedAtom<T>(key: string, initial: T, schema: ZodType<T>) {
  // Keep changes across unmounts even if browser storage is unavailable or full.
  let pending: T | undefined;
  function read(raw: string | null): T {
    if (raw === null) return initial;
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : initial;
    } catch {
      return initial;
    }
  }
  return atomWithStorage<T>(
    key,
    initial,
    {
      getItem(name) {
        if (pending !== undefined) return pending;
        try {
          return read(localStorage.getItem(name));
        } catch {
          return initial;
        }
      },
      setItem(name, value) {
        try {
          localStorage.setItem(name, JSON.stringify(value));
          pending = undefined;
        } catch {
          pending = value;
        }
      },
      removeItem(name) {
        try {
          localStorage.removeItem(name);
          pending = undefined;
        } catch {
          pending = initial;
        }
      },
      subscribe(name, update) {
        function changed(event: StorageEvent) {
          if (event.key !== null && event.key !== name) return;
          try {
            if (event.storageArea !== localStorage) return;
          } catch {
            return;
          }
          pending = undefined;
          update(read(event.newValue));
        }
        window.addEventListener("storage", changed);
        return () => window.removeEventListener("storage", changed);
      },
    },
    { getOnInit: true },
  );
}
