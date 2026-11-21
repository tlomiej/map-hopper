/**
 * Applies the host app's light/dark theme to a plugin element as a
 * `map-hopper-dark` class; the stylesheet overrides the default light
 * tokens under that class.
 *
 * The theme is read from the host DOM first (`data-theme` attribute or a
 * theme class on `<html>`/`<body>`), because the app theme does not
 * necessarily match the OS `prefers-color-scheme` — keying off the media
 * query alone made text invisible when the two disagreed. Only when the
 * host gives no signal do we fall back to the OS preference.
 */

const DARK_CLASS = "map-hopper-dark";

/** "dark"/"light" when the host signals its theme, null otherwise. */
const hostTheme = (): "dark" | "light" | null => {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  const inClass = (c: string) =>
    root.classList.contains(c) || document.body?.classList.contains(c) === true;
  if (attr === "dark" || inClass("dark") || inClass("theme-dark")) return "dark";
  if (attr === "light" || inClass("light") || inClass("theme-light")) return "light";
  return null;
};

/**
 * Toggle {@link DARK_CLASS} on `el` to match the current theme, and keep it
 * in sync with OS preference changes. Returns a cleanup function.
 *
 * Note: a theme switch inside the host app itself is picked up on the next
 * panel open (no live observer — keeps this module tiny).
 */
export const initTheme = (el: HTMLElement): (() => void) => {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const host = hostTheme();
    el.classList.toggle(DARK_CLASS, host ? host === "dark" : mq.matches);
  };
  apply();
  mq.addEventListener("change", apply);
  return () => mq.removeEventListener("change", apply);
};
