/** A ready-made map application the panel can open. */
export interface MapAppPreset {
  name: string;
  /** URL template; see PLACEHOLDERS in ./utils/urlTemplate. */
  template: string;
}

/** Add new applications here. */
export const PRESETS: MapAppPreset[] = [
  {
    name: "OpenStreetMap",
    template: "https://www.openstreetmap.org/#map={zoom}/{lat}/{lng}",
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
      "https://mapy.geoportal.gov.pl/imapnext/imap/index.html?mapview={lat}%2C{lng}%2C{scale}s",
  },
  {
    // Apple Maps sets the zoom via span = visible height,width in degrees.
    name: "Apple Maps",
    template:
      "https://maps.apple.com/frame?center={lat}%2C{lng}&span={latspan}%2C{lngspan}",
  },
  {
    // map=lat,lng,zoom with the common 256 px web-map zoom.
    name: "HERE WeGo",
    template: "https://wego.here.com/?map={lat}%2C{lng}%2C{zoom}",
  },
  {
    // "@lat,lng,<zoom>z"; Google accepts a fractional 256 px web-map zoom.
    name: "Google Maps",
    template: "https://www.google.com/maps/@{lat},{lng},{zoomf}z",
  },
];
