import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { PRESETS } from "./presets";
import {
  createCustomPreset,
  loadCustomPresets,
  saveCustomPresets,
  type CustomPreset,
} from "./customPresets";
import { PLACEHOLDER_INFO, buildUrl, isValidTemplate, readView } from "./viewport";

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
export function HopperPanel({ getMap }: HopperPanelProps) {
  const [custom, setCustom] = useState<CustomPreset[]>(() => loadCustomPresets());
  /** `null` = tile list; `"new"` = add form; a preset = edit form. */
  const [editing, setEditing] = useState<CustomPreset | "new" | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Build the URL for the current map view, reporting failures in the panel. */
  function currentUrl(template: string): string | null {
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
  }

  function open(template: string) {
    const next = currentUrl(template);
    if (next) window.open(next, "_blank", "noopener,noreferrer");
  }

  /** Copy the URL the tile would open; resolves true on success. */
  async function copy(template: string): Promise<boolean> {
    const next = currentUrl(template);
    if (!next) return false;
    if (await copyText(next)) return true;
    setError("Nie udało się skopiować linku do schowka.");
    return false;
  }

  function updateCustom(next: CustomPreset[]) {
    setCustom(next);
    if (!saveCustomPresets(next)) {
      setError("Nie udało się zapisać szablonów w pamięci lokalnej.");
    }
  }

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
}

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

function Tile({ name, custom, onOpen, onCopy, onEdit }: TileProps) {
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
}

interface TemplateFormProps {
  /** Preset being edited, or `null` when adding a new one. */
  initial: CustomPreset | null;
  onSave: (name: string, template: string) => void;
  onCancel: () => void;
  /** Present only in edit mode. */
  onRemove?: () => void;
}

/**
 * Full-panel form for adding or editing a custom template. Deletion is
 * confirmed with {@link ConfirmDialog} drawn over the panel.
 */
function TemplateForm({ initial, onSave, onCancel, onRemove }: TemplateFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [template, setTemplate] = useState(initial?.template ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const urlId = useId();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę aplikacji.");
      return;
    }
    if (!isValidTemplate(template)) {
      setError("URL musi zaczynać się od http:// lub https:// i nie zawierać spacji.");
      return;
    }
    onSave(name, template);
  }

  return (
    <form className="map-hopper-panel" onSubmit={handleSubmit}>
      <header className="map-hopper-header">
        <h3>{initial ? "Edytuj szablon" : "Nowy szablon"}</h3>
        {onRemove && (
          <button
            type="button"
            className="map-hopper-button map-hopper-button-small map-hopper-button-danger"
            onClick={() => setConfirmingRemove(true)}
          >
            Usuń
          </button>
        )}
      </header>

      <label className="map-hopper-field">
        <span>Nazwa</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="np. Google Maps"
          autoFocus
        />
      </label>

      <div className="map-hopper-field">
        <div className="map-hopper-label-row">
          <label htmlFor={urlId}>URL</label>
          <InfoTooltip />
        </div>
        <textarea
          id={urlId}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          placeholder="https://www.google.com/maps/@{lat},{lng},{zoom}z"
          rows={3}
          spellCheck={false}
        />
      </div>

      {error && <div className="map-hopper-error">{error}</div>}

      <div className="map-hopper-actions">
        <button
          type="button"
          className="map-hopper-button map-hopper-button-secondary"
          onClick={onCancel}
        >
          Anuluj
        </button>
        <button type="submit" className="map-hopper-button">
          {initial ? "Zapisz" : "Dodaj"}
        </button>
      </div>

      {onRemove && confirmingRemove && (
        <ConfirmDialog
          message={`Usunąć szablon „${initial?.name}”?`}
          confirmLabel="Usuń"
          onCancel={() => setConfirmingRemove(false)}
          onConfirm={onRemove}
        />
      )}
    </form>
  );
}

/**
 * The "i" button next to the URL label. Hovering or focusing it shows the
 * placeholder reference as a tooltip; clicking pins it open until the user
 * clicks it again, clicks outside, or presses Escape.
 */
function InfoTooltip() {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const open = hover || pinned;

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPinned(false);
        setHover(false);
      }
    }
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setPinned(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="map-hopper-tooltip-anchor"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        className={`map-hopper-info-toggle${open ? " is-active" : ""}`}
        aria-label="Dostępne mapowania"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setPinned((v) => !v)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
      >
        i
      </button>
      {open && (
        <div className="map-hopper-tooltip map-hopper-info" role="tooltip" id={tooltipId}>
          <strong>Dostępne mapowania</strong>
          <p>
            W URL wpisz parametry w nawiasach klamrowych. Przy otwieraniu
            zostaną zastąpione wartościami z bieżącego widoku mapy.
          </p>
          <dl>
            {PLACEHOLDER_INFO.map((p) => (
              <div key={p.key}>
                <dt>
                  <code>{p.key}</code>
                </dt>
                <dd>{p.info}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </span>
  );
}

interface ConfirmDialogProps {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Modal confirmation drawn over the panel (dimmed backdrop). Replaces
 * `window.confirm`, which desktop webviews may not block on. Escape or a click
 * on the backdrop cancels.
 */
function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const messageId = useId();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="map-hopper-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="map-hopper-modal"
        role="alertdialog"
        aria-modal="true"
        aria-describedby={messageId}
      >
        <p id={messageId}>{message}</p>
        <div className="map-hopper-actions">
          <button
            type="button"
            className="map-hopper-button map-hopper-button-secondary"
            onClick={onCancel}
            autoFocus
          >
            Anuluj
          </button>
          <button
            type="button"
            className="map-hopper-button map-hopper-button-danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Write text to the clipboard. Falls back to a hidden textarea + execCommand
 * where the async Clipboard API is missing or denied (some desktop webviews).
 */
async function copyText(text: string): Promise<boolean> {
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
}
