import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { DifficultySelector } from "@/components/difficulty-selector";

function handleDifficultyChange(): void {}

const meta: Meta<Parameters<typeof DifficultySelector>[0]> = {
  args: {
    difficulty: "medium",
    onChange: handleDifficultyChange,
  },
  render: (args) => <DifficultySelector {...args} />,
  title: "Controls/DifficultySelector",
};

export default meta;

type Story = StoryObj<Parameters<typeof DifficultySelector>[0]>;

export const MediumSelected: Story = {};

export const LowSelected: Story = {
  args: { difficulty: "low" },
};

export const HellSelected: Story = {
  args: { difficulty: "hell" },
};
