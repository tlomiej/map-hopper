/**
 * UI translations. English is the default; Polish is used when the host page
 * or the browser prefers it.
 *
 * Every locale must satisfy {@link Messages} (derived from `en`), so a missing
 * or misspelled key in a translation is a compile error.
 */

import type { PlaceholderKey } from "./utils/urlTemplate";

export type Locale = "en" | "pl";

const en = {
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

export type Messages = typeof en;

const pl: Messages = {
  controlTitle: "Map Hopper: otwórz widok w innej aplikacji",

  apps: "Aplikacje",
  addTemplate: "Dodaj własny szablon",
  filterApps: "Filtruj aplikacje",
  filterPlaceholder: "Szukaj aplikacji…",
  clearFilter: "Wyczyść wyszukiwanie",
  noMatches: "Brak aplikacji pasujących do wyszukiwania.",
  openIn: (name) => `Otwórz bieżący widok w ${name}`,
  copyLink: (name) => `Kopiuj link do ${name}`,
  copied: "Skopiowano",
  editTemplate: (name) => `Edytuj szablon ${name}`,

  mapUnavailable: "Mapa GeoLibre nie jest dostępna.",
  copyFailed: "Nie udało się skopiować linku do schowka.",
  saveFailed: "Nie udało się zapisać szablonów w pamięci lokalnej.",
  templateNotHttp: "Szablon musi zaczynać się od http:// lub https://",

  newTemplate: "Nowy szablon",
  editTemplateTitle: "Edytuj szablon",
  remove: "Usuń",
  name: "Nazwa",
  namePlaceholder: "np. Google Maps",
  url: "URL",
  nameRequired: "Podaj nazwę aplikacji.",
  urlInvalid: "URL musi zaczynać się od http:// lub https:// i nie zawierać spacji.",
  cancel: "Anuluj",
  save: "Zapisz",
  add: "Dodaj",
  confirmRemove: (name) => `Usunąć szablon „${name}”?`,

  placeholdersTitle: "Dostępne mapowania",
  placeholdersIntro:
    "W URL wpisz parametry w nawiasach klamrowych. Przy otwieraniu zostaną zastąpione wartościami z bieżącego widoku mapy.",
  placeholders: {
    "{lat}": "szerokość geograficzna środka widoku (WGS84)",
    "{lng}": "długość geograficzna środka widoku (WGS84)",
    "{zoom}": "zoom całkowity, standard 256 px, np. 14 (OSM, HERE, Leaflet)",
    "{zoomf}": "zoom ułamkowy (2 miejsca po przecinku), standard 256 px, np. 14.02 (Google Maps)",
    "{zoomgl}": "zoom MapLibre / Mapbox GL (512 px), np. Mapillary",
    "{scale}": "mianownik skali, np. 2000 dla 1:2000",
    "{west}": "zachodnia krawędź widoku",
    "{south}": "południowa krawędź widoku",
    "{east}": "wschodnia krawędź widoku",
    "{north}": "północna krawędź widoku",
    "{bbox}": "zasięg jako west,south,east,north",
    "{latspan}": "wysokość widoku w stopniach (północ − południe), np. span w Apple Maps",
    "{lngspan}": "szerokość widoku w stopniach (wschód − zachód)",
  },
};

export const MESSAGES: Record<Locale, Messages> = { en, pl };

/**
 * Pick the UI locale from language tags in priority order (e.g. the host
 * page's `<html lang>`, then `navigator.languages`). The first tag we support
 * wins; anything else falls back to English.
 */
export const detectLocale = (languages: readonly (string | null | undefined)[]): Locale => {
  for (const tag of languages) {
    const base = tag?.trim().toLowerCase().split(/[-_]/)[0];
    if (base === "pl" || base === "en") return base;
  }
  return "en";
};

const environmentLanguages = (): string[] => {
  const tags: string[] = [];
  if (typeof document !== "undefined") tags.push(document.documentElement.lang);
  if (typeof navigator !== "undefined") {
    tags.push(...(navigator.languages ?? []), navigator.language);
  }
  return tags;
};

/** Active locale, resolved once when the plugin loads. */
export const locale: Locale = detectLocale(environmentLanguages());

/** Messages for the active locale. */
export const t: Messages = MESSAGES[locale];
