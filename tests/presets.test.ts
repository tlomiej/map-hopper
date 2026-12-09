import { describe, expect, it } from "vitest";
import { loadPresets } from "../src/presets";

const okResponse = (body: unknown): Response =>
  ({ ok: true, status: 200, json: async () => body }) as unknown as Response;

const fetchReturning = (body: unknown) => async () => okResponse(body);

describe("loadPresets", () => {
  it("reads and trims valid presets", async () => {
    const presets = await loadPresets(
      "https://plugins.test/presets.json",
      fetchReturning([
        { name: " OpenStreetMap ", template: " https://osm.test/#map={zoom}/{lat}/{lng} " },
        { name: "Google Maps", template: "https://g.test/@{lat},{lng},{zoomf}z" },
      ]),
    );
    expect(presets).toEqual([
      { name: "OpenStreetMap", template: "https://osm.test/#map={zoom}/{lat}/{lng}" },
      { name: "Google Maps", template: "https://g.test/@{lat},{lng},{zoomf}z" },
    ]);
  });

  it("drops malformed and non-http entries", async () => {
    const presets = await loadPresets(
      "https://plugins.test/presets.json",
      fetchReturning([
        { name: "OK", template: "https://ok.test/{lat}" },
        { name: "Bad", template: "javascript:alert(1)" },
        { name: "", template: "https://noname.test" },
        { template: "https://noname.test" },
        42,
      ]),
    );
    expect(presets).toEqual([{ name: "OK", template: "https://ok.test/{lat}" }]);
  });

  it("throws on a non-OK response", async () => {
    const notFound = async () =>
      ({ ok: false, status: 404, json: async () => [] }) as unknown as Response;
    await expect(
      loadPresets("https://plugins.test/presets.json", notFound),
    ).rejects.toThrow("presets.json: HTTP 404");
  });

  it("throws when the payload is not an array", async () => {
    await expect(
      loadPresets("https://plugins.test/presets.json", fetchReturning({})),
    ).rejects.toThrow("presets.json: expected an array of presets");
  });

  it("throws when no valid presets survive validation", async () => {
    await expect(
      loadPresets("https://plugins.test/presets.json", fetchReturning([{ name: "Bad" }])),
    ).rejects.toThrow("presets.json: no valid presets");
  });
});
