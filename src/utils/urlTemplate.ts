import { t } from "../i18n";
import { scaleDenominator, type MapView } from "./mapView";

/** Placeholders understood by {@link buildUrl}, in display order; descriptions live in ../i18n. */
export const PLACEHOLDERS = [
  "{lat}",
  "{lng}",
  "{zoom}",
  "{zoomf}",
  "{zoomgl}",
  "{scale}",
  "{west}",
  "{south}",
  "{east}",
  "{north}",
  "{bbox}",
  "{latspan}",
  "{lngspan}",
] as const;

export type PlaceholderKey = (typeof PLACEHOLDERS)[number];

/** True when the template is an http(s) URL that {@link buildUrl} accepts. */
export const isValidTemplate = (template: string): boolean => {
  return /^https?:\/\/\S+$/i.test(template.trim());
};

/**
 * Fill a URL template with the given view.
 *
 * `{zoom}` / `{zoomf}` use the common 256 px web-map convention (OSM, Google,
 * Leaflet), which is MapLibre zoom + 1. `{zoomgl}` is the raw MapLibre /
 * Mapbox GL zoom (512 px tiles), e.g. for Mapillary.
 * `{bbox}` is `west,south,east,north`. `{scale}` is the rounded scale
 * denominator (see {@link scaleDenominator}). `{latspan}` / `{lngspan}` are the
 * view's height / width in degrees (e.g. Apple Maps `span`).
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
    latspan: f(view.north - view.south),
    // A view crossing the antimeridian has east < west.
    lngspan: f(view.east >= view.west ? view.east - view.west : view.east - view.west + 360),
  };
  return trimmed.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? values[key] : match,
  );
};
