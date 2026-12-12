import { createElement } from "react";
import { createRoot } from "react-dom/client";

import { HopperPanel } from "./components";
import { MapHopperControl } from "./controls/MapHopperControl";
import type {
  GeoLibreAppAPI,
  GeoLibreMapControlPosition,
  GeoLibrePlugin,
} from "./host-api";
import { initTheme } from "./ui/theme";
import { bundledPresetsBytes, loadPresets } from "./presets";

import "./style.css";

type AppAPI = GeoLibreAppAPI<MapHopperControl>;

/** Must match geolibre-plugin/plugin.json (id, name, version). */
const PLUGIN_ID = "map-hopper";
const PANEL_ID = "map-hopper-panel";

let control: MapHopperControl | null = null;
let position: GeoLibreMapControlPosition = "top-right";
let disposePanel: (() => void) | null = null;
let appApi: AppAPI | null = null;
const readPresets = () =>
  loadPresets(async () => {
    const bytes = await appApi?.readPluginAsset?.(PLUGIN_ID, "presets.json");
    return bytes ?? bundledPresetsBytes();
  });

const togglePanel = (app: AppAPI): void => {
  if (app.getActiveRightPanel?.() === PANEL_ID) {
    app.closeRightPanel?.(PANEL_ID);
  } else {
    app.openRightPanel?.(PANEL_ID);
  }
};

/** Register the right panel whose body is rendered by React. */
const registerPanel = (app: AppAPI): (() => void) | null => {
  if (!app.registerRightPanel) return null;
  const unregister = app.registerRightPanel({
    id: PANEL_ID,
    title: "Map Hopper",
    defaultWidth: 320,
    render(container) {
      // GeoLibre hands us plain DOM. React is bundled into the plugin and gets
      // its own root here, independent of the host's UI framework.
      const stopTheme = initTheme(container);
      const root = createRoot(container);
      root.render(
        createElement(HopperPanel, {
          getMap: () => control?.getMap(),
          readPresets,
        }),
      );
      return () => {
        stopTheme();
        root.unmount();
      };
    },
  });
  return () => {
    app.closeRightPanel?.(PANEL_ID);
    unregister();
  };
};

export const plugin: GeoLibrePlugin<MapHopperControl> = {
  id: PLUGIN_ID,
  name: "Map Hopper",
  version: "0.1.1",
  activate(app) {
    appApi = app;
    control = control ?? new MapHopperControl(() => togglePanel(app));
    if (!app.addMapControl(control, position)) {
      control = null;
      return false;
    }
    disposePanel = registerPanel(app);
    app.openRightPanel?.(PANEL_ID);
  },
  deactivate(app) {
    appApi = null;
    disposePanel?.();
    disposePanel = null;
    if (!control) return;
    app.removeMapControl(control);
    control = null;
  },
  getMapControlPosition() {
    return position;
  },
  setMapControlPosition(app, nextPosition) {
    position = nextPosition;
    if (!control) return;
    app.removeMapControl(control);
    if (!app.addMapControl(control, position)) {
      control = null;
      return false;
    }
  },
};

export default plugin;
