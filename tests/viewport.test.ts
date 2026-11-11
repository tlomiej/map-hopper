import { describe, expect, it } from "vitest";
import { buildUrl, type MapView } from "../src/viewport";

const view: MapView = {
  west: 19.9,
  south: 50.0,
  east: 20.1,
  north: 50.1,
  lat: 50.05,
  lon: 20.0,
  zoom: 11.4,
};

describe("buildUrl", () => {
  it("fills centre and web-map zoom (MapLibre zoom + 1)", () => {
    expect(
      buildUrl("https://www.openstreetmap.org/#map={zoom}/{lat}/{lon}", view),
    ).toBe("https://www.openstreetmap.org/#map=12/50.050000/20.000000");
  });

  it("fills bbox and fractional zoom", () => {
    expect(buildUrl("https://x.test/?bbox={bbox}&z={zoomf}", view)).toBe(
      "https://x.test/?bbox=19.900000,50.000000,20.100000,50.100000&z=12.40",
    );
  });

  it("builds a Mapillary URL with the raw MapLibre zoom", () => {
    expect(
      buildUrl(
        "https://www.mapillary.com/app/?lat={lat}&lng={lng}&z={zoomgl}",
        view,
      ),
    ).toBe("https://www.mapillary.com/app/?lat=50.050000&lng=20.000000&z=11.40");
  });

  it("leaves unknown placeholders untouched", () => {
    expect(buildUrl("https://x.test/{foo}", view)).toBe("https://x.test/{foo}");
  });

  it("rejects non-http templates", () => {
    expect(() => buildUrl("javascript:alert(1)", view)).toThrow();
  });
});
