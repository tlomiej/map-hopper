import type { IControl, Map as MapLibreMap } from "maplibre-gl";

import { t } from "../i18n";

const ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
  'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/>' +
  '<path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

/**
 * A 29x29 map button. It gives the plugin a handle on the GeoLibre map (via
 * `onAdd`) and toggles the plugin's right panel when clicked.
 */
export class MapHopperControl implements IControl {
  private _map?: MapLibreMap;
  private _container?: HTMLElement;
  private readonly _onClick: () => void;

  constructor(onClick: () => void) {
    this._onClick = onClick;
  }

  onAdd(map: MapLibreMap): HTMLElement {
    this._map = map;
    const container = document.createElement("div");
    container.className =
      "maplibregl-ctrl maplibregl-ctrl-group map-hopper-ctrl";
    const button = document.createElement("button");
    button.type = "button";
    button.title = t.controlTitle;
    button.setAttribute("aria-label", button.title);
    button.innerHTML = ICON;
    button.addEventListener("click", () => this._onClick());
    container.appendChild(button);
    this._container = container;
    return container;
  }

  onRemove(): void {
    this._container?.remove();
    this._container = undefined;
    this._map = undefined;
  }

  getMap(): MapLibreMap | undefined {
    return this._map;
  }
}
