import type { Meta, StoryObj } from "@storybook/react-vite";
import { OpenLogResultKinds, Roles, type ReplayMessage } from "../../src/contracts.js";
import { selectLocalization } from "../../src/localization.js";
import { ReplayScreen } from "./ReplayScreen";

const ja = selectLocalization(["ja"]);
const en = selectLocalization(["en"]);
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
  title: "Components/ReplayScreen",
  component: ReplayScreen,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  beforeEach: () => {
    const previous = window.caart;
    window.caart = {
      getLocalization: async () => ja,
      openLog: async () => ({
        kind: OpenLogResultKinds.opened,
        name: "demo.jsonl",
        messages: sampleMessages,
      }),
    };
    return () => {
      window.caart = previous;
    };
  },
  args: {
    localization: ja,
  },
} satisfies Meta<typeof ReplayScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const English: Story = {
  args: {
    localization: en,
  },
};
