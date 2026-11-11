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

/** Placeholders understood by {@link buildUrl}. */
export const PLACEHOLDERS = [
  "{lat}",
  "{lon}",
  "{lng}",
  "{zoom}",
  "{zoomf}",
  "{zoomgl}",
  "{west}",
  "{south}",
  "{east}",
  "{north}",
  "{bbox}",
] as const;

/**
 * Fill a URL template with the given view.
 *
 * `{zoom}` / `{zoomf}` use the common 256 px web-map convention (OSM, Google,
 * Leaflet), which is MapLibre zoom + 1. `{zoomgl}` is the raw MapLibre /
 * Mapbox GL zoom (512 px tiles), e.g. for Mapillary. `{lng}` aliases `{lon}`.
 * `{bbox}` is `west,south,east,north`.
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
  };
  return trimmed.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? values[key] : match,
  );
}
