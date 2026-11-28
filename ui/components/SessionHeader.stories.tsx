import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SessionHeader } from "./SessionHeader";

const meta = {
  title: "Components/SessionHeader",
  component: SessionHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    openLabel: "ログを開く",
    opening: false,
    onOpen: fn(),
  },
} satisfies Meta<typeof SessionHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    sessionName: "",
  },
};

export const WithSessionName: Story = {
  args: {
    sessionName: "demo.jsonl",
  },
};

export const Opening: Story = {
  args: {
    sessionName: "demo.jsonl",
    opening: true,
  },
};

export const LongSessionName: Story = {
  args: {
    sessionName:
      "2026-01-01T09-00-00-very-long-codex-session-file-name-for-checking-truncation-behavior.jsonl",
  },
};
