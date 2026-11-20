import { useEffect, useRef, useState } from "react";

import { t } from "./i18n";

const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
  'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';

const CLOSE_ICON =
  '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" ' +
  'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

export interface FilterBarProps {
  /** Current filter text. */
  query: string;
  /** Called whenever the filter text changes. */
  onQueryChange: (query: string) => void;
}

/**
 * Inline expanding search bar for the tile list.
 *
 * Renders a magnifier icon on the left; clicking it expands an input field
 * to the right (inline in the panel header), filtering tiles live.
 */
export const FilterBar = ({ query, onQueryChange }: FilterBarProps) => {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input whenever the bar expands.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const toggle = () => {
    setOpen((v) => {
      if (v) onQueryChange("");
      return !v;
    });
  };

  return (
    <div className={`map-hopper-filter${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="map-hopper-filter-toggle"
        title={t.filterApps}
        aria-label={t.filterApps}
        aria-expanded={open}
        onClick={toggle}
      >
        <span dangerouslySetInnerHTML={{ __html: SEARCH_ICON }} />
      </button>

      <div className="map-hopper-filter-input-wrap">
        <input
          ref={inputRef}
          type="text"
          className="map-hopper-filter-input"
          placeholder={t.filterPlaceholder}
          value={query}
          tabIndex={open ? 0 : -1}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="map-hopper-filter-clear"
            title={t.clearFilter}
            aria-label={t.clearFilter}
            tabIndex={open ? 0 : -1}
            onClick={() => {
              onQueryChange("");
              inputRef.current?.focus();
            }}
          >
            <span dangerouslySetInnerHTML={{ __html: CLOSE_ICON }} />
          </button>
        )}
      </div>
    </div>
  );
};
