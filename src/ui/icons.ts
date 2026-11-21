/**
 * Icon registry: imports every raw SVG from `./svg/` and exposes them as a
 * name → markup map. Add a new icon by dropping an `.svg` file into `./svg/`
 * and adding one import + one entry here.
 */

import search from "./svg/search.svg?raw";
import close from "./svg/close.svg?raw";
import add from "./svg/add.svg?raw";
import copy from "./svg/copy.svg?raw";
import check from "./svg/check.svg?raw";
import edit from "./svg/edit.svg?raw";
import externalLink from "./svg/external-link.svg?raw";

export const icons = {
  search,
  close,
  add,
  copy,
  check,
  edit,
  externalLink,
} as const;

export type IconName = keyof typeof icons;
