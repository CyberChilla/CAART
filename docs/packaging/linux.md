# Ubuntu x64 Debian package

## Build from source

On Ubuntu 24.04 x64, follow the Node.js requirements in the
[packaging instructions](README.md) and run:

```sh
npm ci
npm run package -- --linux --config packaging/linux.yml
```

The build writes `artifacts/CAART-<version>-amd64.deb`. The Debian architecture name
for x64 is `amd64`.

## Install and play a log

Use APT to install the package and resolve its dependencies. Use the path to the
actual download or local build.

```sh
sudo apt install ./CAART-0.1.0-amd64.deb
```

Launch **CAART** from the applications menu or run `caart` from a graphical
session. Save a copy of `examples/demo.jsonl` as `セッション ログ.jsonl`,
select it in **Open log** and press **Play**. All three messages should appear.

## Runtime dependencies and verification

Run `dpkg-deb --field ./CAART-0.1.0-amd64.deb Depends` to see the declared runtime
packages. They cover GTK, desktop integration, NSS, the X11 and accessibility
libraries, ALSA audio and GBM graphics. APT resolves their dependencies from the
Ubuntu repositories. The installed desktop app includes Electron.

The packaging workflow checks dependency resolution and shared library loading
in a minimal Ubuntu 24.04 container. It also installs the package and verifies
launch and replay behind Xvfb on an Ubuntu 24.04 x64 runner.
