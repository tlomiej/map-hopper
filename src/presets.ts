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
  {
    // cp=lat~lng, lvl=zoom with the common 256 px web-map zoom.
    name: "Bing Maps",
    template: "https://www.bing.com/maps?cp={lat}~{lng}&lvl={zoom}",
  },
  {
    // lat/lon/zoom with the common 256 px web-map zoom.
    name: "TomTom",
    template: "https://www.tomtom.com/map/share/?lat={lat}&lon={lng}&zoom={zoom}",
  },
  {
    // ll=lng,lat (note the order), z=zoom with the common 256 px web-map zoom.
    name: "Yandex Maps",
    template: "https://yandex.com/maps/?ll={lng}%2C{lat}&z={zoom}",
  },
  {
    // ll=lat,lng, zoom with the common 256 px web-map zoom.
    name: "Waze",
    template: "https://www.waze.com/ul?ll={lat}%2C{lng}&zoom={zoom}",
  },
];
