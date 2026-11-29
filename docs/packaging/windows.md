# Windows x64 setup executable

## Build and install a test copy

On Windows x64, follow the Node.js requirements in the
[packaging instructions](README.md) and run:

```powershell
npm ci
npm run package -- --win --config packaging/windows.yml
```

Run `artifacts/CAART-<version>-x64.exe` to install CAART for the current user.
Open CAART from the Start menu. Save a copy of `examples/demo.jsonl` as
`セッション ログ.jsonl`, select it in **Open log** and press **Play**. All three
messages should appear. The packaging workflow checks the installed app on
Windows Server 2025 x64 with both a Windows path and a WSL 2 path.

## Open a session stored in WSL

Start the distribution that contains the log. Inside WSL, use `wslpath -w` with
the log's Linux path to get the corresponding Windows path. In CAART, select the
file using that path, for example
`\\wsl.localhost\Ubuntu-24.04\home\<user>\.codex\sessions\<session>.jsonl`.
The Windows file picker needs the UNC path because Linux paths like
`/home/<user>/...` refer to the distribution's filesystem. If the distro or its
share is unavailable, copy the log to a Windows folder through `/mnt/c` and open
that copy. See [Microsoft's WSL interop guide](https://learn.microsoft.com/en-us/windows/dev-environment/wsl-interop).

## Sign a public installer

The CI build is unsigned. A downloaded unsigned setup executable can show
**Windows protected your PC** or be blocked by device policy. Signing displays a
verified publisher, and a new signed download can still prompt while it builds
reputation. See [Microsoft's SmartScreen guidance](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation).

Use a Microsoft Artifact Signing Public Trust profile for release Authenticode
signing. Configure `win.azureSignOptions` in the release build configuration
with the account endpoint, `codeSigningAccountName`, `certificateProfileName`
and the certificate's `publisherName`. Provide signing credentials through the
release environment and build with `-c.forceCodeSigning=true`. Check that
`Get-AuthenticodeSignature` reports `Valid` and the expected publisher for both
the setup executable and installed `CAART.exe`. Then test the downloaded
installer in an ordinary Windows user account. See
[electron-builder's signing instructions](https://www.electron.build/v26/docs/features/code-signing/code-signing-win/).
