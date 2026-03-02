// ── Claude Code Hook Payloads ──

export interface SessionStartHookInput {
  session_id: string;
  project_path: string;
  model?: string;
}

export interface SessionEndHookInput {
  session_id: string;
}

export interface PermissionRequestHookInput {
  session_id: string;
  tool_name: string;
  tool_input: Record<string, unknown>;
}

export interface PermissionRequestHookOutput {
  decision?: "approve" | "deny";
  // Empty object {} means fallback to local dialog
}

export interface PostToolUseHookInput {
  session_id: string;
  tool_name: string;
  tool_input: Record<string, unknown>;
  tool_output?: string;
}

export interface NotificationHookInput {
  session_id: string;
  message: string;
}

// ── Domain Models ──

export type DeviceStatus = "online" | "offline";
export type SessionStatus = "active" | "ended";
export type ToolUsageStatus = "success" | "error";
export type PermissionStatus = "pending" | "approved" | "denied" | "timeout";
export type NotificationChannelType = "bark" | "telegram" | "web_push";

export interface Device {
  id: string;
  name: string;
  hostname: string;
  platform: string;
  status: DeviceStatus;
  lastHeartbeat: string;
  authToken?: string;
}

export interface Session {
  id: string;
  deviceId: string;
  projectPath: string;
  model: string | null;
  status: SessionStatus;
  startedAt: string;
  endedAt: string | null;
}

export interface ToolUsage {
  id: number;
  sessionId: string;
  toolName: string;
  toolInput: string; // JSON string
  output: string | null;
  status: ToolUsageStatus;
  createdAt: string;
}

export interface PermissionRequest {
  id: string;
  sessionId: string;
  deviceId: string;
  toolName: string;
  toolInput: string; // JSON string
  status: PermissionStatus;
  createdAt: string;
  timeoutAt: string;
  resolvedAt: string | null;
}

export interface NotificationChannel {
  id: number;
  type: NotificationChannelType;
  config: string; // JSON string
  enabled: boolean;
}
