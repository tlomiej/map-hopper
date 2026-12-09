/**
 * Polish translations. Must satisfy {@link Messages} (derived from `en`), so a
 * missing or misspelled key here is a compile error.
 */

import type { Messages } from "./en";

export const pl: Messages = {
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
  presetsLoadFailed:
    "Nie udało się wczytać wbudowanej listy aplikacji z presets.json.",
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
