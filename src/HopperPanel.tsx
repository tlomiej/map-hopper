import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useState } from "react";
import { FilterBar } from "./FilterBar";
import { t } from "./i18n";
import { PRESETS } from "./presets";
import { TemplateForm } from "./TemplateForm";
import { copyText } from "./utils/clipboard";
import {
  createCustomPreset,
  loadCustomPresets,
  saveCustomPresets,
  type CustomPreset,
} from "./utils/customPresets";
import { readView } from "./utils/mapView";
import { buildUrl } from "./utils/urlTemplate";

export interface HopperPanelProps {
  /** Returns the GeoLibre map, or undefined when the control is not mounted. */
  getMap: () => MapLibreMap | undefined;
}

/**
 * React body of the Map Hopper right-sidebar panel. The list view shows one
 * tile per application (built-in and user-defined); clicking a tile opens the
 * current view there. The "add template" button and a custom tile's edit button
 * swap the whole panel for {@link TemplateForm}.
 */
export const HopperPanel = ({ getMap }: HopperPanelProps) => {
  const [custom, setCustom] = useState<CustomPreset[]>(() =>
    loadCustomPresets(),
  );
  /** `null` = tile list; `"new"` = add form; a preset = edit form. */
  const [editing, setEditing] = useState<CustomPreset | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Live filter text for the tile list; empty string shows everything. */
  const [filter, setFilter] = useState("");

  /** Build the URL for the current map view, reporting failures in the panel. */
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

  /** Copy the URL the tile would open; resolves true on success. */
  const copy = async (template: string): Promise<boolean> => {
    const next = currentUrl(template);
    if (!next) return false;
    if (await copyText(next)) return true;
    setError(t.copyFailed);
    return false;
  };

  const updateCustom = (next: CustomPreset[]) => {
    setCustom(next);
    if (!saveCustomPresets(next)) {
      setError(t.saveFailed);
    }
  };

  /** Case-insensitive substring match on the preset name. */
  const matches = (name: string): boolean =>
    name.toLowerCase().includes(filter.trim().toLowerCase());

  const filteredPresets = PRESETS.filter((p) => matches(p.name));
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
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </header>

      <div className="map-hopper-tiles">
        {filteredPresets.map((p) => (
          <Tile
            key={p.name}
            name={p.name}
            onOpen={() => open(p.template)}
            onCopy={() => copy(p.template)}
          />
        ))}
        {filteredCustom.map((p) => (
          <Tile
            key={p.id}
            name={p.name}
            custom
            onOpen={() => open(p.template)}
            onCopy={() => copy(p.template)}
            onEdit={() => setEditing(p)}
          />
        ))}
        {filter.trim() && !hasMatches && (
          <div className="map-hopper-no-matches">{t.noMatches}</div>
        )}
      </div>

      {error && <div className="map-hopper-error">{error}</div>}
    </div>
  );
};

interface TileProps {
  name: string;
  custom?: boolean;
  onOpen: () => void;
  onCopy: () => Promise<boolean>;
  onEdit?: () => void;
}

const COPY_ICON =
  "M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z";
const CHECK_ICON = "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z";

const Tile = ({ name, custom, onOpen, onCopy, onEdit }: TileProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="map-hopper-tile-wrap">
      <button
        type="button"
        className={`map-hopper-tile-copy${copied ? " is-copied" : ""}`}
        title={copied ? t.copied : t.copyLink(name)}
        aria-label={t.copyLink(name)}
        onClick={async () => setCopied(await onCopy())}
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path fill="currentColor" d={copied ? CHECK_ICON : COPY_ICON} />
        </svg>
      </button>
      <button
        type="button"
        className={`map-hopper-tile${custom ? " map-hopper-tile-custom" : ""}`}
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
          ✎
        </button>
      )}
    </div>
  );
};
