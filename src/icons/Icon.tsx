import { icons, type IconName } from "./index";

export interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon = ({ name, size, className }: IconProps) => (
  <span
    className={className ? `map-hopper-icon ${className}` : "map-hopper-icon"}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: icons[name] }}
  />
);
