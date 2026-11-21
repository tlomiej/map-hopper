import type { IControl, Map as MapLibreMap } from "maplibre-gl";

import { t } from "../i18n";
import { icons } from "../ui/icons";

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
    button.innerHTML = icons.externalLink;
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
