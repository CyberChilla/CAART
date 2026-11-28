# macOS DMG for Apple Silicon

## Build and install a test copy

On an Apple Silicon Mac, follow the Node.js requirements in the
[packaging instructions](README.md) and run:

```sh
npm ci
CSC_IDENTITY_AUTO_DISCOVERY=false npm run package -- --mac --config packaging/macos.yml \
  -c.mac.identity=- -c.mac.hardenedRuntime=false -c.mac.notarize=false
```

Open `artifacts/CAART-<version>-arm64.dmg`, drag **CAART** into **Applications**,
and eject the disk image. Launch the installed copy. Save a copy of
`examples/demo.jsonl` as `セッション ログ.jsonl`, choose it in **Open log** and
press **Play**. All three messages should appear.

The test DMG uses an ad-hoc signature for use on the build Mac. A DMG downloaded
from CI may be blocked by Gatekeeper. The packaging workflow mounts the DMG,
copies the app out of it and verifies replay on an Apple Silicon macOS 15 runner.
The same installation and replay check passed locally on macOS 26.6.2.

## Sign and notarize a public DMG

Use an Apple Developer ID Application certificate. On the build Mac, install it
in the keychain or supply the exported certificate and password through
`CSC_LINK` and `CSC_KEY_PASSWORD`. Configure a notarytool keychain profile named
`CAART_NOTARY` with App Store Connect API credentials. Keep credentials outside
the checkout.

```sh
npm run package -- --mac --config packaging/macos.yml \
  -c.forceCodeSigning=true -c.dmg.sign=true -c.mac.notarize=false

dmg="artifacts/CAART-$(node -p 'require("./package.json").version')-arm64.dmg"
codesign --verify --strict "$dmg"
xcrun notarytool submit "$dmg" --keychain-profile CAART_NOTARY --wait
xcrun stapler staple "$dmg"
xcrun stapler validate "$dmg"
```

The builder signs the app with the hardened runtime and signs the DMG.
Notarize the outer DMG and staple its ticket before distributing it. Test the
downloaded DMG on another Apple Silicon Mac with Gatekeeper enabled. See
[Apple's distribution guide](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution).
