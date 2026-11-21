/**
 * Fallback theme handling for plugin elements.
 *
 * The host app (GeoLibre) signals its light/dark theme in the DOM — a `.dark`
 * class or `data-theme` attribute on an ancestor. That case needs no JS at
 * all: the stylesheet scopes the dark tokens under `.dark .map-hopper-panel`
 * etc., and since the plugin renders inside the host DOM, CSS reacts to theme
 * toggles instantly.
 *
 * This module only covers hosts that give NO signal: it then follows the OS
 * `prefers-color-scheme` and toggles our own `map-hopper-dark` class.
 */

const DARK_CLASS = "map-hopper-dark";

/** Ancestor selectors by which a host can signal its theme. */
const HOST_SIGNAL = ".dark, .light, .theme-dark, .theme-light, [data-theme]";

export const initTheme = (el: HTMLElement): (() => void) => {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const hostSignaled = el.closest(HOST_SIGNAL) !== null;
    el.classList.toggle(DARK_CLASS, !hostSignaled && mq.matches);
  };
  apply();
  mq.addEventListener("change", apply);
  return () => mq.removeEventListener("change", apply);
};
