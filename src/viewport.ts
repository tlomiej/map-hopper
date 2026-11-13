import type { Map as MapLibreMap } from "maplibre-gl";
import { PLACEHOLDER_KEYS, t } from "./i18n";

/** Visible map extent and centre, in WGS84 degrees. */
export interface MapView {
  west: number;
  south: number;
  east: number;
  north: number;
  lat: number;
  lng: number;
  /** MapLibre zoom (512 px tiles). */
  zoom: number;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/** Read the current visible extent from a MapLibre map. */
export const readView = (map: MapLibreMap): MapView => {
  const b = map.getBounds();
  const c = map.getCenter().wrap();
  return {
    west: clamp(b.getWest(), -180, 180),
    south: clamp(b.getSouth(), -90, 90),
    east: clamp(b.getEast(), -180, 180),
    north: clamp(b.getNorth(), -90, 90),
    lat: c.lat,
    lng: c.lng,
    zoom: map.getZoom(),
  };
};

/** Placeholders understood by {@link buildUrl}; descriptions live in ./i18n. */
export const PLACEHOLDERS = PLACEHOLDER_KEYS;

/** True when the template is an http(s) URL that {@link buildUrl} accepts. */
export const isValidTemplate = (template: string): boolean => {
  return /^https?:\/\/\S+$/i.test(template.trim());
};

/** OGC standardized rendering pixel size (0.28 mm), in metres. */
const OGC_PIXEL_SIZE_M = 0.00028;
const EARTH_CIRCUMFERENCE_M = 40075016.686;

/**
 * Map scale denominator (e.g. 2000 for 1:2000) at the view centre, using the
 * OGC 0.28 mm pixel convention, for apps that position by scale.
 */
export const scaleDenominator = (view: MapView): number => {
  const metresPerPixel =
    (EARTH_CIRCUMFERENCE_M * Math.cos((view.lat * Math.PI) / 180)) /
    (512 * 2 ** view.zoom);
  return metresPerPixel / OGC_PIXEL_SIZE_M;
};

/**
 * Fill a URL template with the given view.
 *
 * `{zoom}` / `{zoomf}` use the common 256 px web-map convention (OSM, Google,
 * Leaflet), which is MapLibre zoom + 1. `{zoomgl}` is the raw MapLibre /
 * Mapbox GL zoom (512 px tiles), e.g. for Mapillary.
 * `{bbox}` is `west,south,east,north`. `{scale}` is the rounded scale
 * denominator (see {@link scaleDenominator}).
 *
 * @throws Error when the template is not an http(s) URL.
 */
export const buildUrl = (template: string, view: MapView): string => {
  const trimmed = template.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error(t.templateNotHttp);
  }
  const f = (n: number) => n.toFixed(6);
  const webZoom = view.zoom + 1;
  const values: Record<string, string> = {
    lat: f(view.lat),
    lng: f(view.lng),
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
};
