import { describe, expect, it, vi } from "vitest";

import { PlayerNameField } from "@/components/player-name-field";
import { render } from "../render";

describe("PlayerNameField", () => {
  it("exposes a label and hint and commits valid player names", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <PlayerNameField playerName="Stacker" onChange={onChange} />,
    );
    const input = container.querySelector("wa-input")!;
    await input.updateComplete;
    expect(input.label).toBe("Player name");
    expect(input.hint).toMatch(/letters, numbers/i);
    input.value = "Stacker X";
    input.dispatchEvent(new Event("change"));
    expect(onChange).toHaveBeenCalledWith("Stacker X");

    input.value = "!";
    input.dispatchEvent(new Event("change"));
    expect(input.value).toBe("Stacker");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
