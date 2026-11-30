import * as assert from "assert";
import { join } from "path";
import type { TextDocument } from "vscode";
import { assetText } from "../asset-text";
import { fileIcon } from "../file-icon";

suite("asset text", () => {
  test("keeps text that fits, trimmed", () => {
    assert.strictEqual(assetText("  Clawd  "), "Clawd");
    assert.strictEqual(assetText("ok"), "ok");
  });

  test("falls back when shorter than 2 characters", () => {
    assert.strictEqual(assetText(""), "Claude Code");
    assert.strictEqual(assetText("  x "), "Claude Code");
  });

  test("cuts at 128 characters with an ellipsis", () => {
    assert.strictEqual(assetText("a".repeat(128)), "a".repeat(128));
    const cut = assetText("a".repeat(500));
    assert.strictEqual(cut.length, 128);
    assert.ok(cut.endsWith("\u2026"));
  });
});

suite("file icon", () => {
  const doc = (fileName: string, languageId = "plaintext") =>
    ({ fileName, languageId }) as TextDocument;

  test("matches the file name first", () => {
    // The platform's own separator: CI runs on Linux, where basename ignores backslashes
    assert.ok(fileIcon(doc(join("repo", "package.json"), "json")).endsWith("/npm.png"));
  });

  test("falls back to the language, then to text", () => {
    assert.ok(fileIcon(doc("script", "python")).endsWith("/python.png"));
    assert.ok(fileIcon(doc("no-match-here", "nope")).endsWith("/text.png"));
  });
});
