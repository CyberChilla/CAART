# CAART

Coding AI Agent Replay Tool。Codex のローカルセッションをチャット形式で再生するデスクトップアプリです。

## 起動

Node.js 22.13 以降の 22 系、または 24 以降が必要です。

```sh
npm ci
npm start
```

For desktop builds, see [Packaging](docs/packaging/README.md).

## Development

Run `npm run dev` to start CAART with a Vite development server. Changes to React
components and styles update in the running window. Changes to Electron's main
process or preload restart the app. The command also watches both TypeScript
projects for type errors. `npm start` continues to launch the built renderer.

## ログを再生する

1. 「ログを開く」で Codex のセッションファイル（JSONL）を選びます。通常は `~/.codex/sessions` 以下にあります。動作を試すには `examples/demo.jsonl` を開いてください。
2. 再生アイコンを押すと、ユーザーと Codex のテキストメッセージが記録された間隔で表示されます。
3. 一時停止アイコンを押すとその場で止まります。再生アイコンで続きから再開できます。

ファイルは読み取り専用で開き、ログの処理と再生はアプリ内で完結します。

## 表示言語

OS の優先言語に従って、日本語または英語で表示します。どちらも優先言語に含まれない場合は英語で表示します。

## 開発時の整形とチェック

- `npm run fix` で ESLint の自動修正と Prettier の整形を実行します。
- 名前付きの関数は `const name = () => {}` の形で定義します。`npm run lint` は `let` と、`function` を使った関数宣言・関数式をエラーにします。
- `npm run format:check` で整形をチェックします。
- VS Code では、推奨拡張機能の ESLint と Prettier を入れると、保存時に自動修正と整形が実行されます。

## License

CAART is released under the [MIT License](LICENSE).
