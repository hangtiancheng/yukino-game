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
      <a
        class="wordmark"
        href={props.homeHref}
        onClick={props.onHome}
        aria-label="Yukino home"
      >
        <GameMark />
        <span>Yukino</span>
      </a>
      <nav class="toolbar" aria-label="Game options">
        <Button
          className="tool theme-tool"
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
          className="tool sound-tool"
          label={
            props.effectsEnabled ? "Mute sound effects" : "Enable sound effects"
          }
          pressed={props.effectsEnabled}
          onClick={props.onToggleSound}
        >
          <Icon name={props.effectsEnabled ? "volume" : "mute"} />
        </Button>
        <Button
          className="tool settings-tool"
          icon="settings"
          label="Settings"
          expanded={props.settingsOpen}
          onClick={props.onSettings}
        >
          <span class="toolbar-text">Settings</span>
        </Button>
        <Button
          className="tool fullscreen-tool"
          icon={props.immersive ? "minimize" : "maximize"}
          label={props.immersive ? "Exit fullscreen" : "Open fullscreen"}
          href={props.immersive ? props.homeHref : props.fullscreenHref}
          onClick={props.immersive ? props.onHome : props.onFullscreen}
        >
          <span class="toolbar-text">
            {props.immersive ? "Exit fullscreen" : "Fullscreen"}
          </span>
        </Button>
      </nav>
    </header>
  );
}

const hints = [
  ["←", "→", "Move"],
  ["↑", "Rotate"],
  ["↓", "S", "Soft drop"],
  ["Space", "Hard drop"],
  ["C", "Hold"],
  ["P", "Pause"],
  ["R", "Restart"],
];

export function KeyboardHints(): TemplateResult {
  return (
    <section class="keyboard-guide" aria-label="Keyboard controls">
      <h2>
        <Icon name="keyboard" /> Controls
      </h2>
      <div class="key-grid">
        {hints.map((hint) => (
          <span class="key-hint">
            <span>
              {hint.slice(0, -1).map((key) => (
                <kbd>{key}</kbd>
              ))}
            </span>
            <span>{hint.at(-1)}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
