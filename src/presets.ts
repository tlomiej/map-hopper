/** A ready-made map application the panel can open. */
export interface MapAppPreset {
  name: string;
  /** URL template; see PLACEHOLDERS in ./viewport. */
  template: string;
}

/** Add new applications here. */
export const PRESETS: MapAppPreset[] = [
  {
    name: "OpenStreetMap",
    template: "https://www.openstreetmap.org/#map={zoom}/{lat}/{lon}",
  },
  {
    // Mapillary is a Mapbox GL / MapLibre app, so it takes the raw GL zoom.
    name: "Mapillary",
    template: "https://www.mapillary.com/app/?lat={lat}&lng={lng}&z={zoomgl}",
  },
  {
    name: "Mapy.com",
    template: "https://mapy.com/pl/turisticka?x={lng}&y={lat}&z={zoom}",
  },
  {
    name: "Geoportal (iMapNext)",
    template:
      "https://mapy.geoportal.gov.pl/imapnext/imap/index.html?mapview={lat}%2C{lon}%2C{scale}s",
  },
];
