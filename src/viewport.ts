import type { Map as MapLibreMap } from "maplibre-gl";

/** Visible map extent and centre, in WGS84 degrees. */
export interface MapView {
  west: number;
  south: number;
  east: number;
  north: number;
  lat: number;
  lon: number;
  /** MapLibre zoom (512 px tiles). */
  zoom: number;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/** Read the current visible extent from a MapLibre map. */
export function readView(map: MapLibreMap): MapView {
  const b = map.getBounds();
  const c = map.getCenter().wrap();
  return {
    west: clamp(b.getWest(), -180, 180),
    south: clamp(b.getSouth(), -90, 90),
    east: clamp(b.getEast(), -180, 180),
    north: clamp(b.getNorth(), -90, 90),
    lat: c.lat,
    lon: c.lng,
    zoom: map.getZoom(),
  };
}

/** Placeholders understood by {@link buildUrl}, with a Polish description. */
export const PLACEHOLDER_INFO = [
  { key: "{lat}", info: "szerokość geograficzna środka widoku (WGS84)" },
  { key: "{lon}", info: "długość geograficzna środka widoku (WGS84)" },
  { key: "{lng}", info: "to samo co {lon}" },
  { key: "{zoom}", info: "zoom całkowity, standard 256 px (OSM, Google, Leaflet)" },
  { key: "{zoomf}", info: "zoom ułamkowy, standard 256 px" },
  { key: "{zoomgl}", info: "zoom MapLibre / Mapbox GL (512 px), np. Mapillary" },
  { key: "{scale}", info: "mianownik skali, np. 2000 dla 1:2000" },
  { key: "{west}", info: "zachodnia krawędź widoku" },
  { key: "{south}", info: "południowa krawędź widoku" },
  { key: "{east}", info: "wschodnia krawędź widoku" },
  { key: "{north}", info: "północna krawędź widoku" },
  { key: "{bbox}", info: "zasięg jako west,south,east,north" },
] as const;

/** Placeholder names only, e.g. for compact hints. */
export const PLACEHOLDERS = PLACEHOLDER_INFO.map((p) => p.key);

/** True when the template is an http(s) URL that {@link buildUrl} accepts. */
export function isValidTemplate(template: string): boolean {
  return /^https?:\/\/\S+$/i.test(template.trim());
}

/** OGC standardized rendering pixel size (0.28 mm), in metres. */
const OGC_PIXEL_SIZE_M = 0.00028;
const EARTH_CIRCUMFERENCE_M = 40075016.686;

/**
 * Map scale denominator (e.g. 2000 for 1:2000) at the view centre, using the
 * OGC 0.28 mm pixel convention, for apps that position by scale.
 */
export function scaleDenominator(view: MapView): number {
  const metresPerPixel =
    (EARTH_CIRCUMFERENCE_M * Math.cos((view.lat * Math.PI) / 180)) /
    (512 * 2 ** view.zoom);
  return metresPerPixel / OGC_PIXEL_SIZE_M;
}

/**
 * Fill a URL template with the given view.
 *
 * `{zoom}` / `{zoomf}` use the common 256 px web-map convention (OSM, Google,
 * Leaflet), which is MapLibre zoom + 1. `{zoomgl}` is the raw MapLibre /
 * Mapbox GL zoom (512 px tiles), e.g. for Mapillary. `{lng}` aliases `{lon}`.
 * `{bbox}` is `west,south,east,north`. `{scale}` is the rounded scale
 * denominator (see {@link scaleDenominator}).
 *
 * @throws Error when the template is not an http(s) URL.
 */
export function buildUrl(template: string, view: MapView): string {
  const trimmed = template.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("Szablon musi zaczynać się od http:// lub https://");
  }
  const f = (n: number) => n.toFixed(6);
  const webZoom = view.zoom + 1;
  const values: Record<string, string> = {
    lat: f(view.lat),
    lon: f(view.lon),
    lng: f(view.lon),
    zoom: String(Math.round(webZoom)),
    zoomf: webZoom.toFixed(2),
    zoomgl: view.zoom.toFixed(2),
    west: f(view.west),
    south: f(view.south),
    east: f(view.east),
    north: f(view.north),
    bbox: [view.west, view.south, view.east, view.north].map(f).join(","),
    scale: String(Math.round(scaleDenominator(view))),
  };
  return trimmed.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? values[key] : match,
  );
}
