import { describe, expect, it } from "vitest";
import { MESSAGES, detectLocale } from "../src/i18n";
import type { MapView } from "../src/utils/mapView";
import { PLACEHOLDERS, buildUrl } from "../src/utils/urlTemplate";

describe("detectLocale", () => {
  it("defaults to English", () => {
    expect(detectLocale([])).toBe("en");
    expect(detectLocale(["de-DE", "fr"])).toBe("en");
    expect(detectLocale([null, undefined, ""])).toBe("en");
  });

  it("picks Polish from a regional tag", () => {
    expect(detectLocale(["pl-PL"])).toBe("pl");
    expect(detectLocale(["de", "PL_pl"])).toBe("pl");
  });

  it("respects priority order (host page lang before browser)", () => {
    expect(detectLocale(["en", "pl-PL"])).toBe("en");
    expect(detectLocale(["", "pl", "en"])).toBe("pl");
  });
});

describe("messages", () => {
  it("describe every placeholder buildUrl understands, in every locale", () => {
    for (const messages of Object.values(MESSAGES)) {
      expect(Object.keys(messages.placeholders).sort()).toEqual(
        [...PLACEHOLDERS].sort(),
      );
    }
  });

  it("list only placeholders that buildUrl actually fills", () => {
    const view: MapView = {
      west: 0, south: 0, east: 1, north: 1, lat: 0.5, lng: 0.5, zoom: 10,
    };
    for (const key of PLACEHOLDERS) {
      expect(buildUrl(`https://x.test/${key}`, view)).not.toContain(key);
    }
  });
});
