import { readFileSync } from "fs";
import { join } from "path";

// install.ps1 writes the same defaults into a new settings.json, a test keeps them in step
export const DEFAULT_SETTINGS = {
  clawd: {
    /** Replaces "Clawd" in every line */
    name: "Clawd",
    talk: {
      /** "default", "brainrot" (the same lines with slang and emojis) or "kurzgesagt" (dry German officialese) */
      lines: "default",
      /** Percent of lines that get an extra mood emoji */
      emojis: 25,
      /** Seconds until a new line, Discord shows one update per 15 s */
      every: 15,
    },
    moods: {
      /** Minutes without a prompt */
      hungryAfter: 10,
      asleepAfter: 60,
    },
  },
  status: {
    waiting: {
      /** What the status says while Claude waits */
      as: "competing",
      /** Clawd now and then picks Playing, Listening or Watching for a minute */
      wishes: true,
    },
    /** "auto" (limit countdown, project time at the start of each minute), "limit", "project" or "none" */
    timer: "auto",
    /** Text of the Pet Clawd button, empty hides it */
    petButton: "Pet Clawd",
  },
  /** What reaches Discord, false hides it */
  discordSees: {
    clawd: true,
    chat: { name: true, taskSteps: true, model: true },
    project: { folder: true, files: true, branch: true },
  },
};

export type Settings = typeof DEFAULT_SETTINGS;

const oneOf = (...allowed: string[]) => (value: unknown) => allowed.includes(value as string);
const between = (min: number, max: number) => (value: unknown) => Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
// Discord limits a button's label to 32 characters
const length = (min: number, max: number) => (value: unknown) => (value as string).length >= min && (value as string).length <= max;

const checks: Record<string, (value: unknown) => boolean> = {
  "clawd.name": length(1, 32),
  "clawd.talk.lines": oneOf("default", "brainrot", "kurzgesagt"),
  "clawd.talk.emojis": between(0, 100),
  "clawd.talk.every": between(15, 600),
  "clawd.moods.hungryAfter": between(1, 1440),
  "clawd.moods.asleepAfter": between(1, 1440),
  "status.waiting.as": oneOf("competing", "playing", "listening", "watching"),
  "status.timer": oneOf("auto", "limit", "project", "none"),
  "status.petButton": length(0, 32),
};

// Chosen words don't care about case, names and button text keep theirs
const lowercase = new Set(["clawd.talk.lines", "status.waiting.as", "status.timer"]);

// 0.10.x files were flat, their values still count
const legacy: Record<string, string> = {
  lines: "clawd.talk.lines",
  clawd: "discordSees.clawd",
  wishes: "status.waiting.wishes",
  timer: "status.timer",
  showSessionName: "discordSees.chat.name",
  showTaskSteps: "discordSees.chat.taskSteps",
  showModel: "discordSees.chat.model",
  showFolder: "discordSees.project.folder",
  showFiles: "discordSees.project.files",
  showBranch: "discordSees.project.branch",
};

export const settingsFile = () => join(process.env.LOCALAPPDATA ?? "", "better-presence", "settings.json");

// The file explains itself with // comments, which JSON doesn't allow, so they go before parsing
export function stripComments(text: string) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inString) {
      if (char === "\\") {
        out += char + (text[++i] ?? "");
        continue;
      }
      inString = char !== '"';
    } else if (char === '"') {
      inString = true;
    } else if (char === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") {
        i++;
      }
    }
    out += text[i] ?? "";
  }
  return out;
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);

function get(values: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((value, key) => (isObject(value) ? value[key] : undefined), values);
}

// Takes each value that has the default's type and passes its check, the default otherwise
function merge(defaults: Record<string, unknown>, values: Record<string, unknown>, prefix: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, fallback] of Object.entries(defaults)) {
    const path = prefix + key;
    if (isObject(fallback)) {
      result[key] = merge(fallback, isObject(values[key]) ? values[key] : {}, `${path}.`);
      continue;
    }
    let value = values[key];
    if (typeof value === "string") {
      value = lowercase.has(path) ? value.trim().toLowerCase() : value.trim();
    }
    result[key] = typeof value === typeof fallback && (checks[path]?.(value) ?? true) ? value : fallback;
  }
  return result;
}

// Missing, broken or unknown values fall back to the default one by one, so a typo only costs that setting
export function parseSettings(text: string): Settings {
  let parsed: unknown;
  try {
    // Notepad may save a byte order mark
    parsed = JSON.parse(stripComments(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text));
  } catch {
    parsed = {};
  }
  const values = isObject(parsed) ? parsed : {};
  const settings = merge(DEFAULT_SETTINGS, values, "") as Settings;
  // An old flat value only counts where the new place has nothing valid of its own
  for (const [key, path] of Object.entries(legacy)) {
    if (values[key] === undefined || isObject(values[key]) || get(values, path) !== undefined) {
      continue;
    }
    const keys = path.split(".");
    const last = keys.pop()!;
    const group = keys.reduce<Record<string, unknown>>((node, part) => node[part] as Record<string, unknown>, settings);
    group[last] = merge({ [last]: group[last] }, { [last]: values[key] }, `${keys.join(".")}.`)[last];
  }
  return settings;
}

// Read once at start, the installer restarts the companion after a change
export function readSettings(): Settings {
  try {
    return parseSettings(readFileSync(settingsFile(), "utf8"));
  } catch {
    return parseSettings("");
  }
}
