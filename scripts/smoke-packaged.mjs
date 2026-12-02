import assert from "node:assert/strict";
import { log } from "node:console";
import { copyFile, mkdtemp, readFile, realpath, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import process from "node:process";
import { URL } from "node:url";
import { _electron } from "playwright";

const [executable, demoPath] = process.argv.slice(2);
if (!executable || process.argv.length > 4) {
  throw new Error("Usage: npm run smoke:package -- <packaged executable> [path to demo.jsonl]");
}

const metadata = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const temporaryDirectory = await mkdtemp(join(tmpdir(), "caart-smoke-"));

try {
  const logPath = demoPath ? resolve(demoPath) : join(temporaryDirectory, "セッション ログ.jsonl");
  if (!demoPath) await copyFile(new URL("../examples/demo.jsonl", import.meta.url), logPath);

  const electron = await _electron.launch({
    executablePath: resolve(executable),
    args: [`--user-data-dir=${join(temporaryDirectory, "profile")}`],
    chromiumSandbox: true,
    timeout: 30_000,
  });

  try {
    const { packaged, name, version, architecture, resourcesPath } = await electron.evaluate(
      ({ app }) => ({
        packaged: app.isPackaged,
        name: app.getName(),
        version: app.getVersion(),
        architecture: process.arch,
        resourcesPath: process.resourcesPath,
      }),
    );
    assert.equal(packaged, true);
    assert.equal(name, metadata.productName);
    assert.equal(version, metadata.version);

    const expectedLicense = await readFile(new URL("../LICENSE", import.meta.url), "utf8");
    assert.equal(await readFile(join(resourcesPath, "LICENSE.caart.txt"), "utf8"), expectedLicense);
    const notices = await readFile(join(resourcesPath, "THIRD_PARTY_NOTICES.md"), "utf8");
    assert.match(notices, /^## react - /m);
    assert.match(notices, /Permission is hereby granted/);
    const runtimeDirectory =
      process.platform === "darwin" ? resourcesPath : dirname(await realpath(executable));
    for (const filename of ["LICENSE.electron.txt", "LICENSES.chromium.html"]) {
      assert.ok((await stat(join(runtimeDirectory, filename))).size > 0, `${filename} is empty`);
    }

    const window = await electron.firstWindow({ timeout: 15_000 });
    window.setDefaultTimeout(15_000);
    await electron.evaluate(({ dialog }, path) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [path] });
    }, logPath);

    await window.getByRole("button", { name: /^(Open log|ログを開く)$/ }).click();
    await window.getByText(basename(logPath), { exact: true }).waitFor();
    const timeline = window.getByRole("slider", { name: /^(Playback position|再生位置)$/ });
    const previous = window.getByRole("button", { name: /^(Previous message|前のメッセージへ)$/ });
    const next = window.getByRole("button", { name: /^(Next message|次のメッセージへ)$/ });
    assert.equal(await previous.isDisabled(), true);
    await next.click();
    assert.equal(await timeline.getAttribute("aria-valuenow"), "1");
    await window.getByText("README の起動手順を整理して。", { exact: true }).waitFor();
    await next.click();
    assert.equal(await timeline.getAttribute("aria-valuenow"), "2");
    await previous.press("Enter");
    assert.equal(await timeline.getAttribute("aria-valuenow"), "1");
    assert.equal(await window.locator("main li").count(), 1);
    await previous.click();
    assert.equal(await timeline.getAttribute("aria-valuenow"), "0");
    assert.equal(await previous.isDisabled(), true);

    await timeline.press("End");
    assert.equal(await timeline.getAttribute("aria-valuenow"), "3");
    assert.equal(await next.isDisabled(), true);
    await window.getByRole("button", { name: /^(Play from the start|最初から再生)$/ }).waitFor();
    await previous.click();
    assert.equal(await timeline.getAttribute("aria-valuenow"), "2");
    await timeline.press("Home");
    assert.equal(await timeline.getAttribute("aria-valuenow"), "0");

    const speed = window.getByRole("radiogroup", { name: /^(Playback speed|再生速度)$/ });
    assert.equal(await speed.getByRole("radio", { name: "1×" }).isChecked(), true);
    await speed.getByText("4×", { exact: true }).click();
    assert.equal(await speed.getByRole("radio", { name: "4×" }).isChecked(), true);

    await window.getByRole("button", { name: /^(Play|再生)$/ }).click();
    await window.getByText("README の起動手順を整理して。", { exact: true }).waitFor();
    await window
      .getByText("README に Node.js の要件と起動手順を追記しました。", { exact: false })
      .waitFor();
    await window.getByRole("button", { name: /^(Play from the start|最初から再生)$/ }).waitFor();
    assert.equal(await timeline.getAttribute("aria-valuenow"), "3");
    log(`${name} ${version} (${process.platform}/${architecture}) replayed all 3 demo messages.`);
  } finally {
    await electron.close();
  }
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true, maxRetries: 5 });
}
