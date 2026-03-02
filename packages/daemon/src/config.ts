import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import {
  DAEMON_CONFIG_DIR,
  DAEMON_CONFIG_FILE,
  daemonConfigSchema,
  type DaemonConfig,
} from "@agent-monitor/shared";

function getConfigDir(): string {
  return join(homedir(), DAEMON_CONFIG_DIR);
}

function getConfigPath(): string {
  return join(getConfigDir(), DAEMON_CONFIG_FILE);
}

export function loadConfig(): DaemonConfig {
  const configPath = getConfigPath();
  const raw = readFileSync(configPath, "utf-8");
  return daemonConfigSchema.parse(JSON.parse(raw));
}

export function saveConfig(config: DaemonConfig): void {
  const configDir = getConfigDir();
  mkdirSync(configDir, { recursive: true });

  const configPath = getConfigPath();
  writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", {
    mode: 0o600,
  });
  // Ensure restrictive permissions on the directory too
  try {
    chmodSync(configDir, 0o700);
  } catch {
    // Ignore permission errors on non-Unix systems
  }
}

export function configExists(): boolean {
  try {
    readFileSync(getConfigPath());
    return true;
  } catch {
    return false;
  }
}
