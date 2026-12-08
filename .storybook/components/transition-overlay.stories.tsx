import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { TransitionOverlay } from "@/components/transition-overlay";

const meta: Meta<Parameters<typeof TransitionOverlay>[0]> = {
  args: {
    message: "Press any control to start stacking.",
    onStart: () => undefined,
    onResume: () => undefined,
    phase: "ready",
  },
  render: (args) => (
    <div class="game-stage" style={{ maxWidth: "560px" }}>
      <TransitionOverlay {...args} />
    </div>
  ),
  title: "Game/TransitionOverlay",
};

export default meta;
type Story = StoryObj<Parameters<typeof TransitionOverlay>[0]>;

export const Ready: Story = {};
export const Paused: Story = {
  args: { message: "Paused. Press P to resume.", phase: "paused" },
};
export const Lost: Story = {
  args: { message: "Top out. Press R to restart.", phase: "lost" },
};
