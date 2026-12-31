import { createStore } from "jotai/vanilla";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { playerNameSchema } from "@/schema";
import { storedAtom } from "@/stores/storage";

const key = "test-player";
beforeEach(() => {
  // Node can expose its own unconfigured Web Storage globals.
  const { jsdom } = globalThis as typeof globalThis & {
    jsdom: { window: Window & typeof globalThis };
  };
  vi.stubGlobal("localStorage", jsdom.window.localStorage);
  vi.stubGlobal("Storage", jsdom.window.Storage);
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("normalizes reads and validates cross-tab changes and clear events", () => {
  localStorage.setItem(key, JSON.stringify("  Pilot  "));
  const name = storedAtom(key, "Stacker", playerNameSchema);
  const store = createStore();
  const stop = store.sub(name, () => {});
  expect(store.get(name)).toBe("Pilot");
  for (const [newValue, expected] of [
    ['"  Test "', "Test"],
    ["{}", "Stacker"],
    ['"Pilot"', "Pilot"],
    ["{", "Stacker"],
  ] as const) {
    window.dispatchEvent(
      new StorageEvent("storage", { storageArea: localStorage, key, newValue }),
    );
    expect(store.get(name)).toBe(expected);
  }
  store.set(name, "Pilot");
  window.dispatchEvent(
    new StorageEvent("storage", { storageArea: localStorage }),
  );
  expect(store.get(name)).toBe("Stacker");
  stop();
});

it("keeps changes in memory across remounts if reads and writes fail", () => {
  const denied = () => {
    throw new DOMException("Denied", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(denied);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(denied);
  const store = createStore();
  const name = storedAtom(key, "Stacker", playerNameSchema);
  expect(store.get(name)).toBe("Stacker");
  store.set(name, "Pilot");
  const stop = store.sub(name, () => {});
  expect(store.get(name)).toBe("Pilot");
  stop();
});
