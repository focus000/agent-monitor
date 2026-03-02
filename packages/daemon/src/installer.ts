import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { DAEMON_PORT } from "@agent-monitor/shared";

const CLAUDE_SETTINGS_DIR = join(homedir(), ".claude");
const CLAUDE_SETTINGS_PATH = join(CLAUDE_SETTINGS_DIR, "settings.json");

function buildHookUrl(path: string): string {
  return `http://localhost:${DAEMON_PORT}/hooks/${path}`;
}

function buildHookEntry(path: string, timeout: number) {
  return {
    hooks: [
      {
        type: "http",
        url: buildHookUrl(path),
        timeout,
      },
    ],
  };
}

export function installHooks(): void {
  mkdirSync(CLAUDE_SETTINGS_DIR, { recursive: true });

  let settings: Record<string, unknown> = {};
  if (existsSync(CLAUDE_SETTINGS_PATH)) {
    try {
      settings = JSON.parse(readFileSync(CLAUDE_SETTINGS_PATH, "utf-8"));
    } catch {
      console.warn("[installer] Could not parse existing settings.json, creating new one");
    }
  }

  const hooks = {
    SessionStart: [buildHookEntry("session-start", 5)],
    SessionEnd: [buildHookEntry("session-end", 5)],
    PermissionRequest: [buildHookEntry("permission-request", 120)],
    PostToolUse: [buildHookEntry("post-tool-use", 5)],
    Notification: [buildHookEntry("notification", 5)],
  };

  settings.hooks = hooks;

  writeFileSync(CLAUDE_SETTINGS_PATH, JSON.stringify(settings, null, 2) + "\n");
  console.log(`[installer] Hooks written to ${CLAUDE_SETTINGS_PATH}`);
}

export function uninstallHooks(): void {
  if (!existsSync(CLAUDE_SETTINGS_PATH)) {
    console.log("[installer] No settings.json found");
    return;
  }

  try {
    const settings = JSON.parse(readFileSync(CLAUDE_SETTINGS_PATH, "utf-8"));
    delete settings.hooks;
    writeFileSync(
      CLAUDE_SETTINGS_PATH,
      JSON.stringify(settings, null, 2) + "\n",
    );
    console.log("[installer] Hooks removed from settings.json");
  } catch {
    console.error("[installer] Failed to parse settings.json");
  }
}
