import type { TemplateResult } from "@yukino.js/lit-jsx";
import closeIcon from "lucide-static/icons/x.svg?url";
import crownIcon from "lucide-static/icons/crown.svg?url";
import keyboardIcon from "lucide-static/icons/keyboard.svg?url";
import maximizeIcon from "lucide-static/icons/maximize-2.svg?url";
import minimizeIcon from "lucide-static/icons/minimize-2.svg?url";
import moonIcon from "lucide-static/icons/moon.svg?url";
import playIcon from "lucide-static/icons/play.svg?url";
import pauseIcon from "lucide-static/icons/pause.svg?url";
import resetIcon from "lucide-static/icons/rotate-ccw.svg?url";
import scoringIcon from "lucide-static/icons/calculator.svg?url";
import settingsIcon from "lucide-static/icons/settings-2.svg?url";
import sunIcon from "lucide-static/icons/sun.svg?url";
import trophyIcon from "lucide-static/icons/trophy.svg?url";
import volumeIcon from "lucide-static/icons/volume-2.svg?url";
import muteIcon from "lucide-static/icons/volume-x.svg?url";

const icons = {
  close: closeIcon,
  crown: crownIcon,
  keyboard: keyboardIcon,
  maximize: maximizeIcon,
  minimize: minimizeIcon,
  moon: moonIcon,
  mute: muteIcon,
  pause: pauseIcon,
  play: playIcon,
  reset: resetIcon,
  scoring: scoringIcon,
  settings: settingsIcon,
  sun: sunIcon,
  trophy: trophyIcon,
  volume: volumeIcon,
};

export type IconName = keyof typeof icons;

export function Icon({ name }: { name: IconName }): TemplateResult {
  return (
    <span
      aria-hidden="true"
      class="icon"
      style={{ "--icon-url": `url("${icons[name]}")` }}
    />
  );
}

interface ButtonProps {
  children?: string | TemplateResult | readonly TemplateResult[];
  className?: string;
  icon?: IconName;
  href?: string;
  label?: string;
  disabled?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  onClick?: (event: MouseEvent) => void;
}

export function Button({
  children,
  className,
  icon,
  href,
  label,
  disabled = false,
  pressed,
  expanded,
  onClick,
}: ButtonProps): TemplateResult {
  const props = {
    class: `btn ${className ?? ""}`,
    "aria-label": label,
    title: label,
    ...(onClick && { onClick }),
  };
  const content = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </>
  );
  if (href !== undefined)
    return (
      <a {...props} href={href}>
        {content}
      </a>
    );
  return (
    <button
      {...props}
      type="button"
      aria-pressed={pressed}
      aria-expanded={expanded}
      disabled={disabled}
    >
      {content}
    </button>
  );
}

export function GameMark(): TemplateResult {
  return (
    <span aria-hidden="true" class="game-mark">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
