export const DAEMON_PORT = 3100;
export const DAEMON_HOST = "127.0.0.1";
export const SERVER_PORT = 3000;

export const PERMISSION_REQUEST_TIMEOUT_MS = 120_000;
export const PERMISSION_REQUEST_SAFETY_MARGIN_MS = 3_000;
export const EFFECTIVE_TIMEOUT_MS =
  PERMISSION_REQUEST_TIMEOUT_MS - PERMISSION_REQUEST_SAFETY_MARGIN_MS;

export const NON_BLOCKING_HOOK_TIMEOUT_MS = 5_000;
export const HEARTBEAT_INTERVAL_MS = 30_000;
export const HEARTBEAT_TIMEOUT_MS = 45_000;
export const WS_RECONNECT_INTERVAL_MS = 5_000;
export const WS_MAX_RECONNECT_INTERVAL_MS = 60_000;

export const EVENT_BUFFER_MAX_SIZE = 500;

export const DB_FILE = "agent-monitor.db";
export const DAEMON_CONFIG_DIR = ".agent-monitor";
export const DAEMON_CONFIG_FILE = "config.json";
