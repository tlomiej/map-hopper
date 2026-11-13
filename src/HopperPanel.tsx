import { useState, type FormEvent } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { PRESETS } from "./presets";
import { PLACEHOLDERS, buildUrl, readView } from "./viewport";

export interface HopperPanelProps {
  /** Returns the GeoLibre map, or undefined when the control is not mounted. */
  getMap: () => MapLibreMap | undefined;
}

/**
 * React body of the Map Hopper right-sidebar panel: one tile per configured
 * application (click opens the current view there) plus a collapsible form
 * for an ad-hoc URL template.
 */
export function HopperPanel({ getMap }: HopperPanelProps) {
  const [template, setTemplate] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function open(tpl: string) {
    setError(null);
    setUrl(null);
    const map = getMap();
    if (!map) {
      setError("Mapa GeoLibre nie jest dostępna.");
      return;
    }
    try {
      const next = buildUrl(tpl, readView(map));
      setUrl(next);
      window.open(next, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function handleCustomSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    open(template);
  }

  return (
    <div className="map-hopper-panel">
      <div className="map-hopper-tiles">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="map-hopper-tile"
            title={`Otwórz bieżący widok w ${p.name}`}
            onClick={() => open(p.template)}
          >
            <span className="map-hopper-tile-badge" aria-hidden="true">
              {p.name.charAt(0).toUpperCase()}
            </span>
            <span className="map-hopper-tile-name">{p.name}</span>
          </button>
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

      <details className="map-hopper-custom">
        <summary>Własny szablon URL</summary>
        <form className="map-hopper-custom-form" onSubmit={handleCustomSubmit}>
          <input
            type="text"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            placeholder="https://example.com/?lat={lat}&lon={lon}&z={zoom}"
            spellCheck={false}
          />
          <p className="map-hopper-hint">Dostępne: {PLACEHOLDERS.join(" ")}</p>
          <button
            type="submit"
            className="map-hopper-button"
            disabled={!template.trim()}
          >
            Otwórz widok
          </button>
        </form>
      </details>
    </div>
  );
}
