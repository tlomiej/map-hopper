# Map Hopper

A [GeoLibre](https://github.com/geolibre) plugin that opens the current map view in other map applications via URL parameters. One click on a tile — Google Maps, OpenStreetMap, geoportal.gov.pl and more — and the exact center, zoom or bounding box carries over.

## Features

- **Right-sidebar panel** with a tile per application; clicking a tile opens the current view in a new tab.
- **Copy link** button on every tile, with a copied-state confirmation.
- **Filter bar** to quickly narrow down the application list.
- **Built-in presets** bundled from `geolibre-plugin/presets.json` at build time, so the list is always consistent with the running code.
- **Custom templates** — add, edit and remove your own applications; they persist in `localStorage`.
- **URL templates** validated up front (must be an `http(s)` URL with known placeholders).
- **i18n** — English (default) and Polish; the locale follows the host page / browser language.
- **Theming** — light/dark, follows the host application.

## URL template placeholders

| Placeholder | Value | Example |
| --- | --- | --- |
| `{lat}` / `{lng}` | map center, 6 decimals | `52.231234` |
| `{zoom}` | zoom, web convention (256 px tiles, MapLibre zoom + 1), integer | `13` |
| `{zoomf}` | same web zoom, 2 decimals | `13.40` |
| `{zoomgl}` | raw MapLibre / Mapbox GL zoom (512 px tiles), e.g. for Mapillary | `12.40` |
| `{scale}` | rounded scale denominator | `250000` |
| `{west}` / `{south}` / `{east}` / `{north}` | bounding box edges | `20.900000` |
| `{bbox}` | `west,south,east,north` | `20.90,52.20,21.05,52.28` |
| `{latspan}` / `{lngspan}` | view height / width in degrees (e.g. Apple Maps `span`) | `0.080000` |

Unknown `{keys}` are left untouched; numeric values are formatted with `toFixed(6)`.

Example — OpenStreetMap:

```
https://www.openstreetmap.org/#map={zoom}/{lat}/{lng}
```

## Built-in presets

Apple Maps, ArcGIS Online, Bing Maps, geoportal.gov.pl, Google Maps, HERE WeGo, Mapillary, Mapy.com, NASA Worldview, OpenStreetMap, Yandex Maps.

The list lives in [`geolibre-plugin/presets.json`](geolibre-plugin/presets.json) and is bundled into the plugin entry at build time. Each entry needs a non-empty `name` and a valid `template`; invalid entries are dropped at load time. Edit the file and rebuild to add or remove applications.

## Custom templates

Custom applications are managed from the panel itself ("add template" button, edit button on a custom tile) and stored in `localStorage` under the `map-hopper:custom-presets` key (prefixed, because storage is shared with the GeoLibre host). If storage is unavailable (privacy settings, full quota), custom presets simply do not persist — the panel reports the failure.
