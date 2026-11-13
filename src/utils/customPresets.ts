import type { MapAppPreset } from "../presets";
import { isValidTemplate } from "./urlTemplate";

/** A user-defined application, persisted in localStorage. */
export interface CustomPreset extends MapAppPreset {
  id: string;
}

/** Prefixed with the plugin id: localStorage is shared with GeoLibre. */
export const STORAGE_KEY = "map-hopper:custom-presets";

/** Minimal Storage surface, so tests can pass an in-memory stub. */
type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

const defaultStorage = (): KeyValueStorage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    // Access can throw (e.g. storage disabled by privacy settings).
    return null;
  }
};

const isCustomPreset = (v: unknown): v is CustomPreset => {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.template === "string" &&
    isValidTemplate(o.template)
  );
};

/** Read saved presets; corrupt or missing data yields an empty list. */
export const loadCustomPresets = (
  storage: KeyValueStorage | null = defaultStorage(),
): CustomPreset[] => {
  if (!storage) return [];
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isCustomPreset) : [];
  } catch {
    return [];
  }
};

/** Persist presets; returns false when storage is unavailable or full. */
export const saveCustomPresets = (
  presets: CustomPreset[],
  storage: KeyValueStorage | null = defaultStorage(),
): boolean => {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
};

/** Create a preset with a unique id from user input. */
export const createCustomPreset = (name: string, template: string): CustomPreset => {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim(),
    template: template.trim(),
  };
};
