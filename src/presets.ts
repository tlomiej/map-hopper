import bundledPresets from "../geolibre-plugin/presets.json";
import { isValidTemplate } from "./utils/urlTemplate";

/** A ready-made map application the panel can open. */
export interface MapAppPreset {
  name: string;
  /** URL template; see PLACEHOLDERS in ./utils/urlTemplate. */
  template: string;
}

const isPreset = (v: unknown): v is MapAppPreset => {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.name === "string" &&
    o.name.trim().length > 0 &&
    typeof o.template === "string" &&
    isValidTemplate(o.template)
  );
};

export const bundledPresetsBytes = (): Uint8Array =>
  new TextEncoder().encode(JSON.stringify(bundledPresets));

/**
 * Read the built-in presets from geolibre-plugin/presets.json, so the list can
 * be edited without rebuilding the bundle. GeoLibre evaluates the plugin from
 * a blob URL (its code is read off disk), so the file cannot be fetched
 * relative to `import.meta.url` — the host's `readPluginAsset` API reaches it
 * instead, on both desktop and URL installs. Invalid entries are dropped.
 *
 * @param readAsset Reads presets.json and resolves its bytes, or null when
 * the asset is unavailable on this host.
 * @throws Error when the read yields no data, the JSON is invalid, or no
 * valid preset survives validation.
 */
export const loadPresets = async (
  readAsset: () => Promise<Uint8Array | null>,
): Promise<MapAppPreset[]> => {
  const bytes = await readAsset();
  if (!bytes) {
    throw new Error("presets.json: asset unavailable");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error("presets.json: invalid JSON");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("presets.json: expected an array of presets");
  }
  const presets = parsed.filter(isPreset).map((p) => ({
    name: p.name.trim(),
    template: p.template.trim(),
  }));
  if (presets.length === 0) {
    throw new Error("presets.json: no valid presets");
  }
  return presets;
};
