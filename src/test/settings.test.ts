import * as assert from "assert";
import { readFileSync } from "fs";
import { join } from "path";
import { DEFAULT_SETTINGS, parseSettings, readSettings, stripComments, type Settings } from "../settings";

const withChanges = (change: (settings: Settings) => void) => {
  const settings = structuredClone(DEFAULT_SETTINGS);
  change(settings);
  return settings;
};

suite("settings", () => {
  test("no file or a broken one gives the defaults", () => {
    assert.deepStrictEqual(readSettings(), DEFAULT_SETTINGS);
    for (const text of ["", "not json", "[]", "null", "5", '{ "clawd": 5, "status": [] }']) {
      assert.deepStrictEqual(parseSettings(text), DEFAULT_SETTINGS, text);
    }
  });

  test("each valid value counts, a wrong one only falls back itself", () => {
    const text = JSON.stringify({
      clawd: { name: " Krabbe ", talk: { lines: "BRAINROT", emojis: 150, every: 5 }, moods: { hungryAfter: 5, asleepAfter: 2.5 } },
      status: { waiting: { as: "Watching", wishes: "no" }, timer: "sometimes", petButton: "x".repeat(33) },
      discordSees: { chat: "nope", project: { files: false } },
      other: 1,
    });
    const expected = withChanges((s) => {
      s.clawd.name = "Krabbe";
      s.clawd.talk.lines = "brainrot";
      s.clawd.moods.hungryAfter = 5;
      s.status.waiting.as = "watching";
      s.discordSees.project.files = false;
    });
    assert.deepStrictEqual(parseSettings(String.fromCharCode(0xfeff) + text), expected);
    assert.strictEqual(parseSettings('{ "status": { "petButton": "" } }').status.petButton, "");
    assert.strictEqual(parseSettings('{ "clawd": { "name": "  " } }').clawd.name, "Clawd");
  });

  test("a flat 0.10 file still counts, the new place wins", () => {
    const old = parseSettings('{ "lines": "brainrot", "clawd": false, "showFiles": false, "timer": "none", "wishes": false }');
    assert.deepStrictEqual(old, withChanges((s) => {
      s.clawd.talk.lines = "brainrot";
      s.discordSees.clawd = false;
      s.discordSees.project.files = false;
      s.status.timer = "none";
      s.status.waiting.wishes = false;
    }));
    assert.strictEqual(parseSettings('{ "lines": "brainrot", "clawd": { "talk": { "lines": "default" } } }').clawd.talk.lines, "default");
    assert.strictEqual(parseSettings('{ "lines": "spicy" }').clawd.talk.lines, "default");
  });

  test("the installer writes the same defaults", () => {
    const script = readFileSync(join(__dirname, "..", "..", "install.ps1"), "utf8");
    const json = script.match(/\$defaultSettings = @'\r?\n([\s\S]*?)\r?\n'@/)?.[1];
    assert.ok(json, "no $defaultSettings in install.ps1");
    assert.deepStrictEqual(JSON.parse(stripComments(json)), DEFAULT_SETTINGS);
  });

  test("comments are fine, a // inside a value stays", () => {
    const text = '// top\n{\n  // about Clawd\n  "clawd": { "talk": { "lines": "brainrot" } }, // after\n  "status": { "timer": "none" }\n}\n// end';
    assert.deepStrictEqual(parseSettings(text), withChanges((s) => {
      s.clawd.talk.lines = "brainrot";
      s.status.timer = "none";
    }));
    assert.deepStrictEqual(JSON.parse(stripComments('{ "a": "x // y \\" // z" } // gone')), { a: 'x // y " // z' });
  });
});
