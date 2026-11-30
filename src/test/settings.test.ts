import * as assert from "assert";
import { readFileSync } from "fs";
import { join } from "path";
import { DEFAULT_SETTINGS, parseSettings, readSettings } from "../settings";

suite("settings", () => {
  test("no file or a broken one gives the defaults", () => {
    assert.deepStrictEqual(readSettings(), DEFAULT_SETTINGS);
    for (const text of ["", "not json", "[]", "null", "5"]) {
      assert.deepStrictEqual(parseSettings(text), DEFAULT_SETTINGS, text);
    }
  });

  test("each valid value counts, a wrong one only falls back itself", () => {
    const bom = String.fromCharCode(0xfeff);
    const settings = parseSettings(`${bom}{ "lines": " Brainrot ", "timer": "sometimes", "clawd": "no", "showFiles": false, "other": 1 }`);
    assert.deepStrictEqual(settings, { ...DEFAULT_SETTINGS, lines: "brainrot", showFiles: false });
    assert.strictEqual(parseSettings('{ "timer": "none" }').timer, "none");
    assert.strictEqual(parseSettings('{ "lines": "spicy" }').lines, "default");
  });

  test("the installer writes the same defaults", () => {
    const script = readFileSync(join(__dirname, "..", "..", "install.ps1"), "utf8");
    const json = script.match(/\$defaultSettings = @'\r?\n([\s\S]*?)\r?\n'@/)?.[1];
    assert.ok(json, "no $defaultSettings in install.ps1");
    assert.deepStrictEqual(JSON.parse(json), DEFAULT_SETTINGS);
  });
});
