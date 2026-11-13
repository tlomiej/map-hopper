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

  function open(template: string) {
    setError(null);
    setUrl(null);
    const map = getMap();
    if (!map) {
      setError("Mapa GeoLibre nie jest dostępna.");
      return;
    }
    try {
      const next = buildUrl(template, readView(map));
      setUrl(next);
      window.open(next, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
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
          <Tile key={p.name} name={p.name} onOpen={() => open(p.template)} />
        ))}
        {custom.map((p) => (
          <Tile
            key={p.id}
            name={p.name}
            custom
            onOpen={() => open(p.template)}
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
  /** Present only for user-defined tiles. */
  onEdit?: () => void;
}

function Tile({ name, custom, onOpen, onEdit }: TileProps) {
  return (
    <div className="map-hopper-tile-wrap">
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
