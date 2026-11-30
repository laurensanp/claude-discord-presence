import { readFileSync } from "fs";
import { join } from "path";

// install.ps1 writes the same defaults into a new settings.json, a test keeps them in step
export const DEFAULT_SETTINGS = {
  /** "default" or "brainrot": the same lines with slang and emojis */
  lines: "default",
  /** Clawd's icon and lines in the small icon */
  clawd: true,
  /** While waiting, Clawd now and then switches to Playing, Listening or Watching */
  wishes: true,
  /** "auto" (limit countdown, project time at the start of each minute), "limit", "project" or "none" */
  timer: "auto",
  showSessionName: true,
  showFolder: true,
  showFiles: true,
  showBranch: true,
  showTaskSteps: true,
  showModel: true,
};

export type Settings = typeof DEFAULT_SETTINGS;

const choices: Partial<Record<keyof Settings, string[]>> = {
  lines: ["default", "brainrot"],
  timer: ["auto", "limit", "project", "none"],
};

export const settingsFile = () => join(process.env.LOCALAPPDATA ?? "", "better-presence", "settings.json");

// Missing, broken or unknown values fall back to the default one by one, so a typo only costs that setting
export function parseSettings(text: string): Settings {
  const settings = { ...DEFAULT_SETTINGS };
  let parsed: unknown;
  try {
    // Notepad may save a byte order mark
    parsed = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch {
    return settings;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return settings;
  }
  const values = parsed as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    let value = values[key];
    if (typeof value === "string") {
      value = value.trim().toLowerCase();
    }
    const allowed = choices[key];
    if (typeof value === typeof DEFAULT_SETTINGS[key] && (!allowed || allowed.includes(value as string))) {
      (settings as Record<string, unknown>)[key] = value;
    }
  }
  return settings;
}

// Read once at start, the installer restarts the companion after a change
export function readSettings(): Settings {
  try {
    return parseSettings(readFileSync(settingsFile(), "utf8"));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
