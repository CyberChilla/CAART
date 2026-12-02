# Packaging CAART

CAART uses [electron-builder](https://www.electron.build/v26/docs/) because it can
package the existing production build and create DMG, NSIS and deb installers
through the same CLI. The lockfile pins the packager and Electron versions.

## Build an unpacked app

From a clean checkout on the target OS, use Node.js 22.13 or later on the 22.x
line, or Node.js 24 or newer.

```sh
npm ci
npm run package -- --dir
```

The command rebuilds `dist/` and puts the packaged app in `artifacts/`.
electron-builder gets the product name and version from `package.json`. The
app archive contains the compiled Electron main and preload scripts and the
Vite renderer. Vite bundles the renderer dependencies into its output.

## License files

The installed app includes CAART's MIT license as `LICENSE.caart.txt` and
Vite's generated renderer dependency notices as `THIRD_PARTY_NOTICES.md`.
Both are in the app's resources directory. electron-builder also retains
`LICENSE.electron.txt` and `LICENSES.chromium.html` in the resources directory
on macOS and beside the executable on Windows and Linux.

## Verify launch and replay

Pass the packaged executable to the smoke check. For example, on Apple Silicon:

```sh
npm run smoke:package -- artifacts/mac-arm64/CAART.app/Contents/MacOS/CAART
```

The check launches the app with a temporary profile, selects a copy of
`examples/demo.jsonl` with a Japanese filename through a stubbed native file
picker, and verifies that the packaged app replays the conversation to the end.
It also checks that the installed app contains the app, renderer, Electron,
and Chromium license files.
To exercise the native picker yourself, open CAART, select `examples/demo.jsonl`
in **Open log** and press **Play**. All three messages should appear.
