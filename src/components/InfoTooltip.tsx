import { useEffect, useId, useRef, useState } from "react";

import { t } from "../i18n";
import { PLACEHOLDERS } from "../utils/urlTemplate";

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
        aria-label={t.placeholdersTitle}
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
          <strong>{t.placeholdersTitle}</strong>
          <p>{t.placeholdersIntro}</p>
          <dl>
            {PLACEHOLDERS.map((key) => (
              <div key={key}>
                <dt>
                  <code>{key}</code>
                </dt>
                <dd>{t.placeholders[key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </span>
  );
};
