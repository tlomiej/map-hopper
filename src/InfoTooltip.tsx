import { useEffect, useId, useRef, useState } from "react";
import { PLACEHOLDER_INFO } from "./viewport";

/**
 * The "i" button next to the URL label. Hovering or focusing it shows the
 * placeholder reference as a tooltip; clicking pins it open until the user
 * clicks it again, clicks outside, or presses Escape.
 */
export const InfoTooltip = () => {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const open = hover || pinned;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHover(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setPinned(false);
    };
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
};
