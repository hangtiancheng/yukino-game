import type { GameAction, GameInput } from "@/types";
import {
  createIdleInput,
  drainGameActions,
  pressGameAction,
  setGameInputControl,
} from "@/utils";
import type { GameInputControl } from "@/utils";

const heldKeys = new Map<string, GameInputControl>([
  ["ArrowLeft", "left"],
  ["KeyA", "left"],
  ["ArrowRight", "right"],
  ["KeyD", "right"],
  ["ArrowDown", "softDrop"],
  ["KeyS", "softDrop"],
]);

const actionKeys = new Map<string, GameAction>([
  ["ArrowUp", "rotate-cw"],
  ["KeyW", "rotate-cw"],
  ["KeyX", "rotate-cw"],
  ["KeyZ", "rotate-ccw"],
  ["Space", "hard-drop"],
  ["KeyC", "hold"],
  ["ShiftLeft", "hold"],
  ["ShiftRight", "hold"],
  ["KeyP", "pause"],
  ["Escape", "pause"],
]);

export class GameControls {
  private input = createIdleInput();
  private readonly pressedKeys = new Set<string>();
  private readonly heldPointers = new Map<number, GameInputControl>();

  private readonly restart: () => void;

  constructor(restart: () => void) {
    this.restart = restart;
  }

  readonly keyDown = (event: KeyboardEvent): boolean => {
    if (event.altKey || event.ctrlKey || event.metaKey) return false;
    const control = heldKeys.get(event.code);
    const action = actionKeys.get(event.code);
    if (!control && !action && event.code !== "KeyR") return false;
    event.preventDefault();
    if (event.repeat) return false;

    if (control) {
      this.pressedKeys.add(event.code);
      this.updateHeld(control);
    } else if (action) {
      this.press(action);
    } else {
      this.restart();
    }
    return true;
  };

  readonly keyUp = (event: KeyboardEvent): void => {
    const control = heldKeys.get(event.code);
    if (control && this.pressedKeys.delete(event.code))
      this.updateHeld(control);
  };

  readonly releaseKeys = (): void => {
    this.pressedKeys.clear();
    this.updateHeld("left");
    this.updateHeld("right");
    this.updateHeld("softDrop");
  };

  press(action: GameAction): void {
    this.input = pressGameAction(this.input, action);
  }

  holdPointer(pointerId: number, control: GameInputControl): void {
    this.heldPointers.set(pointerId, control);
    this.updateHeld(control);
  }

  releasePointer(pointerId: number): void {
    const control = this.heldPointers.get(pointerId);
    if (control) {
      this.heldPointers.delete(pointerId);
      this.updateHeld(control);
    }
  }

  reset(): void {
    this.input = createIdleInput();
    this.pressedKeys.clear();
    this.heldPointers.clear();
  }

  takeInput(): GameInput {
    const input = this.input;
    this.input = drainGameActions(input);
    return input;
  }

  private updateHeld(control: GameInputControl): void {
    const pressed =
      [...this.pressedKeys].some((code) => heldKeys.get(code) === control) ||
      [...this.heldPointers.values()].includes(control);
    this.input = setGameInputControl(this.input, control, pressed);
  }
}
