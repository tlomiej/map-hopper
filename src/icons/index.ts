/**
 * Icon set: each icon is a standalone `.svg` file in this folder, imported
 * here as a raw string via Vite's `?raw` suffix. Components reference
 * {@link icons} instead of embedding SVG markup in the source, and only the
 * icons actually used end up in the bundle.
 *
 * The SVGs use `fill="currentColor"`, so their color follows the CSS `color`
 * of the parent button; size is set in `style.css` per icon slot.
 *
 * Paths are the standard Material Icons shapes (Apache License 2.0).
 * To add an icon: drop `name.svg` into this folder and add one import below.
 */

import search from "./search.svg?raw";
import close from "./close.svg?raw";
import add from "./add.svg?raw";
import copy from "./copy.svg?raw";
import check from "./check.svg?raw";
import edit from "./edit.svg?raw";

export const icons = {
  search,
  close,
  add,
  copy,
  check,
  edit,
} as const;

export type IconName = keyof typeof icons;
