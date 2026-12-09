import { isValidTemplate } from "./utils/urlTemplate";

/** A ready-made map application the panel can open. */
export interface MapAppPreset {
  name: string;
  /** URL template; see PLACEHOLDERS in ./utils/urlTemplate. */
  template: string;
}

/**
 * URL of the built-in preset list: geolibre-plugin/presets.json, one level
 * above this bundle (dist/index.js). Held in a variable first so Vite does
 * not treat the `new URL(..., import.meta.url)` below as a build-time asset
 * reference — the file must stay outside the bundle to be editable in place.
 */
const moduleUrl = import.meta.url;
const configUrl = new URL("../presets.json", moduleUrl);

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

/**
 * Read the built-in presets from geolibre-plugin/presets.json, so the list
 * can be edited without rebuilding the bundle. Invalid entries are dropped.
 *
 * @throws Error when the fetch fails, the response is not OK, or no valid
 * preset survives validation.
 */
export const loadPresets = async (
  url: string = configUrl.href,
  fetchImpl: typeof fetch = (input) => globalThis.fetch(input),
): Promise<MapAppPreset[]> => {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`presets.json: HTTP ${response.status}`);
  }
  const parsed: unknown = await response.json();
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
