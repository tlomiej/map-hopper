import { describe, expect, it } from "vitest";
import { bundledPresetsBytes, loadPresets } from "../src/presets";

const encode = (value: unknown): Uint8Array =>
  new TextEncoder().encode(JSON.stringify(value));

/** Stub for the host's readPluginAsset, handing back in-file bytes. */
const asset = (value: unknown) => async () => encode(value);

describe("loadPresets", () => {
  it("reads and trims valid presets", async () => {
    const presets = await loadPresets(
      asset([
        {
          name: " OpenStreetMap ",
          template: " https://osm.test/#map={zoom}/{lat}/{lng} ",
        },
        { name: "Google Maps", template: "https://g.test/@{lat},{lng},{zoomf}z" },
      ]),
    );
    expect(presets).toEqual([
      {
        name: "OpenStreetMap",
        template: "https://osm.test/#map={zoom}/{lat}/{lng}",
      },
      { name: "Google Maps", template: "https://g.test/@{lat},{lng},{zoomf}z" },
    ]);
  });

  it("drops malformed and non-http entries", async () => {
    const presets = await loadPresets(
      asset([
        { name: "OK", template: "https://ok.test/{lat}" },
        { name: "Bad", template: "javascript:alert(1)" },
        { name: "", template: "https://noname.test" },
        { template: "https://noname.test" },
        42,
      ]),
    );
    expect(presets).toEqual([
      { name: "OK", template: "https://ok.test/{lat}" },
    ]);
  });

  it("throws when the asset is unavailable", async () => {
    await expect(loadPresets(async () => null)).rejects.toThrow(
      "presets.json: asset unavailable",
    );
  });

  it("throws on invalid JSON", async () => {
    const broken = async () => new TextEncoder().encode("{oops");
    await expect(loadPresets(broken)).rejects.toThrow(
      "presets.json: invalid JSON",
    );
  });

  it("throws when the payload is not an array", async () => {
    await expect(loadPresets(asset({}))).rejects.toThrow(
      "presets.json: expected an array of presets",
    );
  });

  it("throws when no valid presets survive validation", async () => {
    await expect(loadPresets(asset([{ name: "Bad" }]))).rejects.toThrow(
      "presets.json: no valid presets",
    );
  });

  it("loads the build-time bundled presets", async () => {
    // The fallback a registry (URL) install uses: it must always be valid.
    const presets = await loadPresets(async () => bundledPresetsBytes());
    expect(presets.length).toBeGreaterThan(0);
    for (const preset of presets) {
      expect(preset.name.trim()).toBe(preset.name);
      expect(preset.template).toMatch(/^https?:\/\//);
    }
  });
});
