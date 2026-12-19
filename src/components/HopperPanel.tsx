import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useState, type MouseEvent } from "react";
import { useClipboard } from "../hooks/useClipboard";
import { useLocale } from "../hooks/useLocale";
import { t } from "../i18n";
import type { MapAppPreset } from "../presets";
import { Icon } from "../ui";
import {
  createCustomPreset,
  loadCustomPresets,
  saveCustomPresets,
  type CustomPreset,
} from "../utils/customPresets";
import { readView } from "../utils/mapView";
import { buildUrl } from "../utils/urlTemplate";
import { FilterBar } from "./FilterBar";
import { TemplateForm } from "./TemplateForm";

export interface HopperPanelProps {
  /** Returns the GeoLibre map, or undefined when the control is not mounted. */
  getMap: () => MapLibreMap | undefined;
  /** Loads the built-in presets bundled from geolibre-plugin/presets.json. */
  readPresets: () => Promise<MapAppPreset[]>;
}

/**
 * React body of the Map Hopper right-sidebar panel. The list view shows one
 * tile per application (built-in and user-defined); clicking a tile opens the
 * current view there. The "add template" button and a custom tile's edit button
 * swap the whole panel for {@link TemplateForm}.
 */
export const HopperPanel = ({ getMap, readPresets }: HopperPanelProps) => {
  useLocale();
  const [custom, setCustom] = useState<CustomPreset[]>(() =>
    loadCustomPresets(),
  );
  const [presets, setPresets] = useState<MapAppPreset[]>([]);
  const [presetsError, setPresetsError] = useState(false);
  const [editing, setEditing] = useState<CustomPreset | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  // Built-in presets come from the copy of geolibre-plugin/presets.json
  // bundled into the entry at build time.
  useEffect(() => {
    let alive = true;
    readPresets()
      .then((loaded) => {
        if (alive) setPresets(loaded);
      })
      .catch(() => {
        if (alive) setPresetsError(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const currentUrl = (template: string): string | null => {
    setError(null);
    const map = getMap();
    if (!map) {
      setError(t.mapUnavailable);
      return null;
    }
    try {
      return buildUrl(template, readView(map));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return null;
    }
  };

  const open = (template: string) => {
    const next = currentUrl(template);
    if (next) window.open(next, "_blank", "noopener,noreferrer");
  };

  const updateCustom = (next: CustomPreset[]) => {
    setCustom(next);
    if (!saveCustomPresets(next)) {
      setError(t.saveFailed);
    }
  };

  const matches = (name: string): boolean =>
    name.toLowerCase().includes(filter.trim().toLowerCase());

  const filteredPresets = presets.filter((p) => matches(p.name));
  const filteredCustom = custom.filter((p) => matches(p.name));
  const hasMatches = filteredPresets.length > 0 || filteredCustom.length > 0;
  if (editing) {
    const existing = editing === "new" ? null : editing;
    return (
      <TemplateForm
        key={existing?.id ?? "new"}
        initial={existing}
        onCancel={() => setEditing(null)}
        onSave={(name, template) => {
          setError(null);
          updateCustom(
            existing
              ? custom.map((p) =>
                  p.id === existing.id
                    ? { ...p, name: name.trim(), template: template.trim() }
                    : p,
                )
              : [...custom, createCustomPreset(name, template)],
          );
          setEditing(null);
        }}
        onRemove={
          existing
            ? () => {
                setError(null);
                updateCustom(custom.filter((p) => p.id !== existing.id));
                setEditing(null);
              }
            : undefined
        }
      />
    );
  }

  return (
    <div className="map-hopper-panel">
      <header className="map-hopper-header">
        <h3>{t.apps}</h3>
        <div className="map-hopper-header-actions">
          <FilterBar query={filter} onQueryChange={setFilter} />
          <button
            type="button"
            className="map-hopper-add"
            title={t.addTemplate}
            aria-label={t.addTemplate}
            onClick={() => {
              setError(null);
              setEditing("new");
            }}
          >
            <Icon name="add" size={18} />
          </button>
        </div>
      </header>

      <div className="map-hopper-tiles">
        {[
          ...filteredPresets.map((p) => ({
            key: p.name,
            name: p.name,
            template: p.template,
            custom: false,
            onEdit: undefined,
          })),
          ...filteredCustom.map((p) => ({
            key: p.id,
            name: p.name,
            template: p.template,
            custom: true,
            onEdit: () => setEditing(p),
          })),
        ].map((entry) => (
          <Tile
            key={entry.key}
            name={entry.name}
            custom={entry.custom}
            onOpen={() => open(entry.template)}
            getUrl={() => currentUrl(entry.template)}
            onCopyError={() => setError(t.copyFailed)}
            onEdit={entry.onEdit}
          />
        ))}
        {filter.trim() && !hasMatches && (
          <div className="map-hopper-no-matches">{t.noMatches}</div>
        )}
      </div>

      {presetsError && (
        <div className="map-hopper-error">{t.presetsLoadFailed}</div>
      )}
      {error && <div className="map-hopper-error">{error}</div>}
    </div>
  );
};

interface TileProps {
  name: string;
  custom?: boolean;
  onOpen: () => void;
  /** Build the URL to copy; `null` means the view is unavailable. */
  getUrl: () => string | null;
  /** Called when the clipboard write itself fails. */
  onCopyError?: () => void;
  onEdit?: () => void;
}

const Tile = ({
  name,
  custom,
  onOpen,
  getUrl,
  onCopyError,
  onEdit,
}: TileProps) => {
  const { copied, copy } = useClipboard();

  const handleCopy = async (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.blur();
    const url = getUrl();
    if (!url) return;
    if (!(await copy(url))) onCopyError?.();
  };

  return (
    <div
      className={`map-hopper-tile${custom ? " map-hopper-tile-custom" : ""}`}
    >
      <button
        type="button"
        className="map-hopper-tile-main"
        title={t.openIn(name)}
        onClick={onOpen}
      >
        <span className="map-hopper-tile-badge" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="map-hopper-tile-name">{name}</span>
      </button>
      {onEdit && (
        <button
          type="button"
          className="map-hopper-tile-edit"
          title={t.editTemplate(name)}
          aria-label={t.editTemplate(name)}
          onClick={onEdit}
        >
          <Icon name="edit" size={14} />
        </button>
      )}
      <button
        type="button"
        className={`map-hopper-tile-copy${copied ? " is-copied" : ""}`}
        title={copied ? t.copied : t.copyLink(name)}
        aria-label={t.copyLink(name)}
        onClick={handleCopy}
      >
        <Icon name={copied ? "check" : "copy"} size={14} />
      </button>
    </div>
  );
};
