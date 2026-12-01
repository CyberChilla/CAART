const english = {
  openLog: "Open log",
  openLogDialog: "Open a Codex log",
  conversation: "Conversation",
  emptyTitle: "Codex sessions",
  emptyHint: "Choose a JSONL file using Open log.",
  readyTitle: "Ready to play",
  readyHint: "Press play to start from the first message.",
  previousMessage: "Previous message",
  play: "Play",
  pause: "Pause",
  replay: "Play from the start",
  nextMessage: "Next message",
  position: "Playback position",
  speed: "Playback speed",
  progressCount: "{shown} of {total} messages",
  user: "User",
  noMessages: "No Codex messages were found in this file.",
  openError: "Could not open the log. Check that the file can be read.",
  invalidLine: "Line {line} is not valid JSON.",
};

const translations = {
  en: english,
  ja: {
    openLog: "ログを開く",
    openLogDialog: "Codex のログを開く",
    conversation: "会話",
    emptyTitle: "Codex のセッション",
    emptyHint: "「ログを開く」から JSONL ファイルを選んでください。",
    readyTitle: "再生の準備ができました",
    readyHint: "再生を押すと、最初のメッセージから表示します。",
    previousMessage: "前のメッセージへ",
    play: "再生",
    pause: "一時停止",
    replay: "最初から再生",
    nextMessage: "次のメッセージへ",
    position: "再生位置",
    speed: "再生速度",
    progressCount: "{total} 件中 {shown} 件を表示",
    user: "ユーザー",
    noMessages: "このファイルに Codex の会話が見つかりませんでした。",
    openError: "ログを開けませんでした。ファイルを読み込めるか確認してください。",
    invalidLine: "{line} 行目を JSON として読み込めませんでした。",
  },
} satisfies Record<"en" | "ja", typeof english>;

export interface Localization {
  language: keyof typeof translations;
  text: typeof english;
}

export const selectLocalization = (preferredLanguages: readonly string[]): Localization => {
  const language =
    preferredLanguages
      .map((tag) => tag.toLowerCase().split(/[-_]/)[0])
      .find((code) => code === "en" || code === "ja") ?? "en";

  return { language, text: translations[language] };
};
