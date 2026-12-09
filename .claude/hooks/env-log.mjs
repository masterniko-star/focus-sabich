// Diagnostic hook: records how Claude Code runs the check hook (folder, Node, selected env names).
// Writes only to Temp/hook-env.log. Prints nothing and always exits 0, so it never blocks an action.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

let tool = "";
try {
  tool = JSON.parse(readFileSync(0, "utf8")).tool_name ?? "";
} catch {
  // No readable JSON on stdin: keep the record without the tool name.
}

const names = ["NODE_ENV", "CI", "TMPDIR", "TEMP", "TMP", "NODE_OPTIONS", "CLAUDECODE", "CLAUDE_PROJECT_DIR", "COMSPEC", "SHELL", "NO_COLOR", "FORCE_COLOR", "NEXT_TELEMETRY_DISABLED", "npm_config_user_agent"];
const env = Object.fromEntries(names.map((name) => [name, process.env[name] ?? null]));
const pathDirs = (process.env.PATH || "").split(path.delimiter);

const record = {
  at: new Date().toISOString(),
  tool,
  cwd: process.cwd(),
  projectDirEnv: process.env.CLAUDE_PROJECT_DIR ?? null,
  execPath: process.execPath,
  nodeVersion: process.version,
  pathEntries: pathDirs.length,
  pathFirstThree: pathDirs.slice(0, 3),
  envVarCount: Object.keys(process.env).length,
  env,
};

try {
  const dir = path.join(root, "Temp");
  mkdirSync(dir, { recursive: true });
  appendFileSync(path.join(dir, "hook-env.log"), JSON.stringify(record) + "\n");
} catch {
  // Logging must never fail the hook.
}
process.exit(0);
