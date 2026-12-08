import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { RendererSelector } from "@/components/renderer-selector";

function handleRendererChange(): void {}

const meta: Meta<Parameters<typeof RendererSelector>[0]> = {
  args: {
    onChange: handleRendererChange,
    selectedRenderer: "dom",
  },
  render: (args) => <RendererSelector {...args} />,
  title: "Controls/RendererSelector",
};

export default meta;

type Story = StoryObj<Parameters<typeof RendererSelector>[0]>;

export const DomSelected: Story = {};

export const PixiSelected: Story = {
  args: { selectedRenderer: "pixi" },
};
