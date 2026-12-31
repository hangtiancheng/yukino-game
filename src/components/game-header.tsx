import type { TemplateResult } from "@yukino.js/lit-jsx";

import { Button, GameMark, Icon } from "./ui";

interface GameHeaderProps {
  immersive: boolean;
  effectsEnabled: boolean;
  settingsOpen: boolean;
  homeHref: string;
  fullscreenHref: string;
  onHome: (event: MouseEvent) => void;
  onFullscreen: (event: MouseEvent) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onSettings: () => void;
}

export function GameHeader(props: GameHeaderProps): TemplateResult {
  return (
    <header class="topbar">
      <div class="navbar">
        <h1>
          <a
            class="wordmark"
            href={props.homeHref}
            onClick={props.onHome}
            aria-label="Yukino Game home"
          >
            <GameMark />
            <span>
              Yukino<span class="max-sm:sr-only"> Game</span>
            </span>
          </a>
        </h1>
        <nav class="toolbar" aria-label="Game options">
          <Button
            className="btn-square btn-ghost"
            label="Toggle light or dark mode"
            onClick={props.onToggleTheme}
          >
            <span class="theme-light">
              <Icon name="moon" />
            </span>
            <span class="theme-dark">
              <Icon name="sun" />
            </span>
          </Button>
          <Button
            className="btn-square btn-ghost"
            label={
              props.effectsEnabled
                ? "Mute sound effects"
                : "Enable sound effects"
            }
            pressed={props.effectsEnabled}
            onClick={props.onToggleSound}
          >
            <Icon name={props.effectsEnabled ? "volume" : "mute"} />
          </Button>
          <Button
            className="tool btn-ghost"
            icon="settings"
            label="Settings"
            expanded={props.settingsOpen}
            onClick={props.onSettings}
          >
            <span class="toolbar-text">Settings</span>
          </Button>
          <Button
            className="tool ml-1 border-base-300 bg-base-100 text-primary shadow-xs hover:border-primary/30 hover:bg-primary/8 sm:ml-2"
            icon={props.immersive ? "minimize" : "maximize"}
            label={props.immersive ? "Exit fullscreen" : "Fullscreen"}
            href={props.immersive ? props.homeHref : props.fullscreenHref}
            onClick={props.immersive ? props.onHome : props.onFullscreen}
          >
            <span class="toolbar-text">
              {props.immersive ? "Exit fullscreen" : "Fullscreen"}
            </span>
          </Button>
        </nav>
      </div>
    </header>
  );
}

const hints = [
  ["←", "→", "Move"],
  ["↑", "Rotate"],
  ["↓", "Soft drop"],
  ["Space", "Hard drop"],
  ["C", "Hold"],
  ["P", "Pause"],
  ["R", "Restart"],
];

export function KeyboardHints(): TemplateResult {
  return (
    <section class="keyboard-guide card" aria-label="Keyboard controls">
      <h2>
        <Icon name="keyboard" /> Controls
      </h2>
      <div class="mt-3 grid flex-1 divide-y divide-base-300/55">
        {hints.map((hint) => (
          <span class="key-hint">
            <span>{hint.at(-1)}</span>
            <span>
              {hint.slice(0, -1).map((key) => (
                <kbd class="kbd kbd-sm">{key}</kbd>
              ))}
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}
