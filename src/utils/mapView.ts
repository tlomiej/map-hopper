import type { Map as MapLibreMap } from "maplibre-gl";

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
