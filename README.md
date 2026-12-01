# CAART

Coding AI Agent Replay Tool。Codex のローカルセッションをチャット形式で再生するデスクトップアプリです。

## 起動

Node.js 22.13 以降の 22 系、または 24 以降が必要です。

```sh
npm ci
npm start
```

For desktop builds, see [Packaging](docs/packaging/README.md).

## ログを再生する

1. 「ログを開く」で Codex のセッションファイル（JSONL）を選びます。通常は `~/.codex/sessions` 以下にあります。動作を試すには `examples/demo.jsonl` を開いてください。
2. 再生アイコンを押すと、ユーザーと Codex のテキストメッセージが記録された間隔で表示されます。
3. 一時停止アイコンを押すとその場で止まります。再生アイコンで続きから再開できます。

ファイルは読み取り専用で開き、ログの処理と再生はアプリ内で完結します。

### Playback controls

- Drag the timeline or use the arrow keys to jump between messages. Home selects the start and End selects the final message. Playback continues from the selected position if it was already running.
- Choose 1×, 2×, or 4×. Changing speed rescales the remaining wait before the next message.
- **Skip long waits** is off by default. When it is on, recorded gaps over two seconds are capped at two seconds before applying the selected speed. The displayed timestamps stay as recorded.

## 表示言語

OS の優先言語に従って、日本語または英語で表示します。どちらも優先言語に含まれない場合は英語で表示します。

## 開発時の整形とチェック

- `npm run fix` で ESLint の自動修正と Prettier の整形を実行します。
- 名前付きの関数は `const name = () => {}` の形で定義します。`npm run lint` は `let` と、`function` を使った関数宣言・関数式をエラーにします。
- `npm run format:check` で整形をチェックします。
- VS Code では、推奨拡張機能の ESLint と Prettier を入れると、保存時に自動修正と整形が実行されます。
