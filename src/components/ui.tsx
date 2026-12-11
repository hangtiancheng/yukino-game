import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
import type { TemplateResult } from "@yukino.js/lit-jsx";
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
import "./web-awesome";

const icons = {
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
  return (
    <wa-button
      className={className ?? ""}
      {...(href === undefined ? {} : { href })}
      aria-label={label}
      title={label ?? ""}
      aria-pressed={pressed}
      aria-expanded={expanded}
      disabled={disabled}
      {...(onClick === undefined ? {} : { onClick })}
    >
      {icon ? (
        <span class="button-icon" slot={children === undefined ? "" : "start"}>
          <Icon name={icon} />
        </span>
      ) : null}
      {children}
    </wa-button>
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
