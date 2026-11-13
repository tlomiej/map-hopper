import { useEffect, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { PRESETS } from "./presets";
import {
  createCustomPreset,
  loadCustomPresets,
  saveCustomPresets,
  type CustomPreset,
} from "./customPresets";
import { TemplateForm } from "./TemplateForm";
import { buildUrl, readView } from "./viewport";

export interface HopperPanelProps {
  /** Returns the GeoLibre map, or undefined when the control is not mounted. */
  getMap: () => MapLibreMap | undefined;
}

/**
 * React body of the Map Hopper right-sidebar panel. The list view shows one
 * tile per application (built-in and user-defined); clicking a tile opens the
 * current view there. "Dodaj własny szablon" and a custom tile's edit button
 * swap the whole panel for {@link TemplateForm}.
 */
export const HopperPanel = ({ getMap }: HopperPanelProps) => {
  const [custom, setCustom] = useState<CustomPreset[]>(() => loadCustomPresets());
  /** `null` = tile list; `"new"` = add form; a preset = edit form. */
  const [editing, setEditing] = useState<CustomPreset | "new" | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Build the URL for the current map view, reporting failures in the panel. */
  const currentUrl = (template: string): string | null => {
    setError(null);
    setUrl(null);
    const map = getMap();
    if (!map) {
      setError("Mapa GeoLibre nie jest dostępna.");
      return null;
    }
    try {
      const next = buildUrl(template, readView(map));
      setUrl(next);
      return next;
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
    setError("Nie udało się skopiować linku do schowka.");
    return false;
  };

  const updateCustom = (next: CustomPreset[]) => {
    setCustom(next);
    if (!saveCustomPresets(next)) {
      setError("Nie udało się zapisać szablonów w pamięci lokalnej.");
    }
  };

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
        <h3>Aplikacje</h3>
        <button
          type="button"
          className="map-hopper-button map-hopper-button-small"
          onClick={() => {
            setError(null);
            setUrl(null);
            setEditing("new");
          }}
        >
          + Dodaj własny szablon
        </button>
      </header>

      <div className="map-hopper-tiles">
        {PRESETS.map((p) => (
          <Tile
            key={p.name}
            name={p.name}
            onOpen={() => open(p.template)}
            onCopy={() => copy(p.template)}
          />
        ))}
        {custom.map((p) => (
          <Tile
            key={p.id}
            name={p.name}
            custom
            onOpen={() => open(p.template)}
            onCopy={() => copy(p.template)}
            onEdit={() => {
              setUrl(null);
              setEditing(p);
            }}
          />
        ))}
      </div>

      {error && <div className="map-hopper-error">{error}</div>}
      {url && (
        <a
          className="map-hopper-link"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {url}
        </a>
      )}
    </div>
  );
};

interface TileProps {
  name: string;
  custom?: boolean;
  onOpen: () => void;
  /** Copies the URL the tile would open; resolves true on success. */
  onCopy: () => Promise<boolean>;
  /** Present only for user-defined tiles. */
  onEdit?: () => void;
}

const COPY_ICON =
  "M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z";
const CHECK_ICON = "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z";

const Tile = ({ name, custom, onOpen, onCopy, onEdit }: TileProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <div className="map-hopper-tile-wrap">
      <button
        type="button"
        className={`map-hopper-tile-copy${copied ? " is-copied" : ""}`}
        title={copied ? "Skopiowano" : `Kopiuj link do ${name}`}
        aria-label={`Kopiuj link do ${name}`}
        onClick={async () => setCopied(await onCopy())}
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path fill="currentColor" d={copied ? CHECK_ICON : COPY_ICON} />
        </svg>
      </button>
      <button
        type="button"
        className={`map-hopper-tile${custom ? " map-hopper-tile-custom" : ""}`}
        title={`Otwórz bieżący widok w ${name}`}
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
          title={`Edytuj szablon ${name}`}
          aria-label={`Edytuj szablon ${name}`}
          onClick={onEdit}
        >
          ✎
        </button>
      )}
    </div>
  );
};

/**
 * Write text to the clipboard. Falls back to a hidden textarea + execCommand
 * where the async Clipboard API is missing or denied (some desktop webviews).
 */
const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    ta.remove();
  }
};
