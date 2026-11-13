import { useState, type FormEvent } from "react";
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
 * current view there. "Dodaj własny szablon" swaps the whole panel for a form.
 */
export function HopperPanel({ getMap }: HopperPanelProps) {
  const [custom, setCustom] = useState<CustomPreset[]>(() => loadCustomPresets());
  const [adding, setAdding] = useState(false);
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

  function remove(preset: CustomPreset) {
    if (!window.confirm(`Usunąć szablon „${preset.name}”?`)) return;
    updateCustom(custom.filter((p) => p.id !== preset.id));
  }

  if (adding) {
    return (
      <AddTemplateForm
        onCancel={() => setAdding(false)}
        onAdd={(name, template) => {
          setError(null);
          updateCustom([...custom, createCustomPreset(name, template)]);
          setAdding(false);
        }}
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
            setAdding(true);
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
            onRemove={() => remove(p)}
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
  onRemove?: () => void;
}

function Tile({ name, custom, onOpen, onRemove }: TileProps) {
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
      {onRemove && (
        <button
          type="button"
          className="map-hopper-tile-remove"
          title={`Usuń szablon ${name}`}
          aria-label={`Usuń szablon ${name}`}
          onClick={onRemove}
        >
          ×
        </button>
      )}
    </div>
  );
}

interface AddTemplateFormProps {
  onAdd: (name: string, template: string) => void;
  onCancel: () => void;
}

function AddTemplateForm({ onAdd, onCancel }: AddTemplateFormProps) {
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("");
  const [error, setError] = useState<string | null>(null);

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
    onAdd(name, template);
  }

  return (
    <form className="map-hopper-panel" onSubmit={handleSubmit}>
      <header className="map-hopper-header">
        <h3>Nowy szablon</h3>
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

      <label className="map-hopper-field">
        <span>URL</span>
        <textarea
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          placeholder="https://www.google.com/maps/@{lat},{lng},{zoom}z"
          rows={3}
          spellCheck={false}
        />
      </label>

      <div className="map-hopper-info">
        <strong>Dostępne mapowania</strong>
        <p>
          W URL wpisz parametry w nawiasach klamrowych. Przy otwieraniu zostaną
          zastąpione wartościami z bieżącego widoku mapy.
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
          Dodaj
        </button>
      </div>
    </form>
  );
}
