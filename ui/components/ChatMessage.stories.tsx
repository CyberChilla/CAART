import { Stack } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Roles } from "../../src/contracts.js";
import { ChatMessage } from "./ChatMessage";

const timeFormat = new Intl.DateTimeFormat("ja", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const baseTimestamp = Date.parse("2026-01-01T09:00:00.000Z");

const meta = {
  title: "Components/ChatMessage",
  component: ChatMessage,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <Stack component="ul" p="md" bg="gray.0" m={0} style={{ listStyle: "none" }}>
        <Story />
      </Stack>
    ),
  ],
  args: {
    userLabel: "ユーザー",
    timeFormat,
  },
} satisfies Meta<typeof ChatMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const User: Story = {
  args: {
    message: {
      role: Roles.user,
      text: "README の起動手順を整理して。",
      timestamp: baseTimestamp,
    },
  },
};

export const Assistant: Story = {
  args: {
    message: {
      role: Roles.assistant,
      text: "初めて使う人が試せるように、必要な環境と起動コマンドを確認します。",
      timestamp: baseTimestamp + 2500,
    },
  },
};

export const WithoutTimestamp: Story = {
  args: {
    message: {
      role: Roles.assistant,
      text: "タイムスタンプが含まれないメッセージの表示例です。",
      timestamp: null,
    },
  },
};

export const Multiline: Story = {
  args: {
    message: {
      role: Roles.assistant,
      text: "README に Node.js の要件と起動手順を追記しました。\n\n1. npm ci\n2. npm start",
      timestamp: baseTimestamp + 5000,
    },
  },
};
