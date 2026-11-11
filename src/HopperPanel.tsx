import { useState, type FormEvent } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { PRESETS } from "./presets";
import { PLACEHOLDERS, buildUrl, readView } from "./viewport";

export interface HopperPanelProps {
  /** Returns the GeoLibre map, or undefined when the control is not mounted. */
  getMap: () => MapLibreMap | undefined;
}

/** React body of the Map Hopper right-sidebar panel. */
export function HopperPanel({ getMap }: HopperPanelProps) {
  const [name, setName] = useState(PRESETS[0].name);
  const [template, setTemplate] = useState(PRESETS[0].template);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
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

  const label = name.trim();

  return (
    <form className="map-hopper-panel" onSubmit={handleSubmit}>
      <label className="map-hopper-field">
        <span>Gotowe aplikacje</span>
        <select
          value={PRESETS.find((p) => p.template === template)?.name ?? ""}
          onChange={(e) => {
            const preset = PRESETS.find((p) => p.name === e.target.value);
            if (!preset) return;
            setName(preset.name);
            setTemplate(preset.template);
            setUrl(null);
            setError(null);
          }}
        >
          <option value="" disabled>
            (własny szablon)
          </option>
          {PRESETS.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="map-hopper-field">
        <span>Nazwa aplikacji</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="map-hopper-field">
        <span>Szablon URL</span>
        <input
          type="text"
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          spellCheck={false}
        />
      </label>
      <p className="map-hopper-hint">Dostępne: {PLACEHOLDERS.join(" ")}</p>
      <button type="submit" className="map-hopper-button">
        {label ? `Otwórz widok w ${label}` : "Otwórz widok"}
      </button>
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
    </form>
  );
}
