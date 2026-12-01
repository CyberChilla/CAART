import { Stack } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Roles, type ReplayMessage } from "../../src/contracts.js";
import { selectLocalization } from "../../src/localization.js";
import { Conversation } from "./Conversation";

const ja = selectLocalization(["ja"]);
const baseTimestamp = Date.parse("2026-01-01T09:00:00.000Z");

const sampleMessages: readonly ReplayMessage[] = [
  {
    role: Roles.user,
    text: "README の起動手順を整理して。",
    timestamp: baseTimestamp,
  },
  {
    role: Roles.assistant,
    text: "初めて使う人が試せるように、必要な環境と起動コマンドを確認します。",
    timestamp: baseTimestamp + 2500,
  },
  {
    role: Roles.assistant,
    text: "README に Node.js の要件と起動手順を追記しました。\n\n1. npm ci\n2. npm start",
    timestamp: baseTimestamp + 5000,
  },
];

const meta = {
  title: "Components/Conversation",
  component: Conversation,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <Stack h={480} gap={0} bg="gray.0">
        <Story />
      </Stack>
    ),
  ],
  args: {
    localization: ja,
    seekRevision: 0,
  },
} satisfies Meta<typeof Conversation>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    messages: [],
    shown: 0,
  },
};

export const Ready: Story = {
  args: {
    messages: sampleMessages,
    shown: 0,
  },
};

export const InProgress: Story = {
  args: {
    messages: sampleMessages,
    shown: 2,
  },
};

export const AllShown: Story = {
  args: {
    messages: sampleMessages,
    shown: sampleMessages.length,
  },
};
