import type { Meta, StoryObj } from "@storybook/web-components-vite";

import { GameStage } from "@/components/game-stage";

const meta: Meta = {
  title: "Game/GameStage",
  render: () => (
    <div class="cabinet" style={{ maxWidth: "560px" }}>
      <GameStage />
    </div>
  ),
};

export default meta;
export const Ready: StoryObj = {};
