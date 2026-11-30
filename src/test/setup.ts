import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

// Loaded before the tests, so the user's own settings (like clawd-lines.txt) don't change what they see
process.env.LOCALAPPDATA = mkdtempSync(join(tmpdir(), "presence-test-"));
