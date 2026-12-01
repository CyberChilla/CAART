import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { selectLocalization } from "../../src/localization.js";
import { PlaybackSpeeds } from "../../src/playback.mjs";
import { PlaybackControls } from "./PlaybackControls";

const ja = selectLocalization(["ja"]);
const en = selectLocalization(["en"]);

const meta = {
  title: "Components/PlaybackControls",
  component: PlaybackControls,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    localization: ja,
    disabled: false,
    speed: PlaybackSpeeds.normal,
    skipIdleGaps: false,
    onToggle: fn(),
    onSeek: fn(),
    onSpeedChange: fn(),
    onSkipIdleGapsChange: fn(),
  },
} satisfies Meta<typeof PlaybackControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    action: "play",
    shown: 0,
    total: 3,
  },
};

export const Playing: Story = {
  args: {
    action: "pause",
    shown: 2,
    total: 3,
    speed: PlaybackSpeeds.double,
    skipIdleGaps: true,
  },
};

export const Ended: Story = {
  args: {
    action: "replay",
    shown: 3,
    total: 3,
  },
};

export const Disabled: Story = {
  args: {
    action: "play",
    shown: 0,
    total: 0,
    disabled: true,
  },
};

export const English: Story = {
  args: {
    action: "pause",
    shown: 2,
    total: 3,
    localization: en,
  },
};
