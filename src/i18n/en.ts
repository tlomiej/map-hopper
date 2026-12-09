/**
 * English translations — the default locale and the source of truth for the
 * {@link Messages} shape. Every other locale file must satisfy `Messages`,
 * so a missing or misspelled key in a translation is a compile error.
 */

import type { PlaceholderKey } from "../utils/urlTemplate";

export const en = {
  // Map control
  controlTitle: "Map Hopper: open this view in another app",

  // Tile list
  apps: "Apps",
  addTemplate: "Add custom template",
  filterApps: "Filter apps",
  filterPlaceholder: "Search apps…",
  clearFilter: "Clear search",
  noMatches: "No apps match your search.",
  openIn: (name: string) => `Open the current view in ${name}`,
  copyLink: (name: string) => `Copy link to ${name}`,
  copied: "Copied",
  editTemplate: (name: string) => `Edit template ${name}`,

  // Errors
  mapUnavailable: "The GeoLibre map is not available.",
  copyFailed: "Could not copy the link to the clipboard.",
  saveFailed: "Could not save templates to local storage.",
  presetsLoadFailed:
    "Could not load the built-in app list from presets.json.",
  templateNotHttp: "The template must start with http:// or https://",

  // Template form
  newTemplate: "New template",
  editTemplateTitle: "Edit template",
  remove: "Delete",
  name: "Name",
  namePlaceholder: "e.g. Google Maps",
  url: "URL",
  nameRequired: "Enter the app name.",
  urlInvalid: "The URL must start with http:// or https:// and contain no spaces.",
  cancel: "Cancel",
  save: "Save",
  add: "Add",
  confirmRemove: (name: string) => `Delete template “${name}”?`,

  // Placeholder help
  placeholdersTitle: "Available placeholders",
  placeholdersIntro:
    "Put parameters in curly braces in the URL. When opening, they are replaced with values from the current map view.",
  placeholders: {
    "{lat}": "latitude of the view centre (WGS84)",
    "{lng}": "longitude of the view centre (WGS84)",
    "{zoom}": "integer zoom, 256 px convention, e.g. 14 (OSM, HERE, Leaflet)",
    "{zoomf}": "fractional zoom (2 decimals), 256 px convention, e.g. 14.02 (Google Maps)",
    "{zoomgl}": "MapLibre / Mapbox GL zoom (512 px), e.g. Mapillary",
    "{scale}": "scale denominator, e.g. 2000 for 1:2000",
    "{west}": "western edge of the view",
    "{south}": "southern edge of the view",
    "{east}": "eastern edge of the view",
    "{north}": "northern edge of the view",
    "{bbox}": "extent as west,south,east,north",
    "{latspan}": "view height in degrees (north − south), e.g. Apple Maps span",
    "{lngspan}": "view width in degrees (east − west)",
  } satisfies Record<PlaceholderKey, string>,
};

/** Shape every locale must satisfy (derived from the English source of truth). */
export type Messages = typeof en;
