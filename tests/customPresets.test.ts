import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  createCustomPreset,
  loadCustomPresets,
  saveCustomPresets,
} from "../src/utils/customPresets";

const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
};

describe("custom presets", () => {
  it("round-trips saved presets", () => {
    const storage = memoryStorage();
    const preset = createCustomPreset("  Google  ", " https://g.test/@{lat},{lng} ");
    expect(saveCustomPresets([preset], storage)).toBe(true);
    expect(loadCustomPresets(storage)).toEqual([
      { id: preset.id, name: "Google", template: "https://g.test/@{lat},{lng}" },
    ]);
  });

  it("returns an empty list for missing or corrupt data", () => {
    expect(loadCustomPresets(memoryStorage())).toEqual([]);
    expect(loadCustomPresets(memoryStorage({ [STORAGE_KEY]: "{oops" }))).toEqual([]);
    expect(loadCustomPresets(null)).toEqual([]);
  });

  it("drops malformed and non-http entries", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify([
        { id: "a", name: "OK", template: "https://ok.test/{lat}" },
        { id: "b", name: "Bad", template: "javascript:alert(1)" },
        { name: "No id", template: "https://x.test" },
        42,
      ]),
    });
    expect(loadCustomPresets(storage).map((p) => p.id)).toEqual(["a"]);
  });

  it("reports failure when storage throws", () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(saveCustomPresets([], full)).toBe(false);
  });
});
