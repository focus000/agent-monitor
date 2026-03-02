import type {
  Device,
  Session,
  PermissionRequest,
  ToolUsage,
  PermissionStatus,
} from "./types.js";

// ── WebSocket Messages: Daemon ↔ Server ──

export type DaemonToServerMessage =
  | DaemonRegisterMessage
  | DaemonHeartbeatMessage
  | DaemonSessionStartMessage
  | DaemonSessionEndMessage
  | DaemonPermissionRequestMessage
  | DaemonPostToolUseMessage
  | DaemonNotificationMessage;

export interface DaemonRegisterMessage {
  type: "daemon:register";
  payload: {
    deviceId: string;
    name: string;
    hostname: string;
    platform: string;
    authToken: string;
  };
}

export interface DaemonHeartbeatMessage {
  type: "daemon:heartbeat";
  payload: { deviceId: string };
}

export interface DaemonSessionStartMessage {
  type: "daemon:session:start";
  payload: {
    deviceId: string;
    sessionId: string;
    projectPath: string;
    model?: string;
  };
}

export interface DaemonSessionEndMessage {
  type: "daemon:session:end";
  payload: {
    deviceId: string;
    sessionId: string;
  };
}

export interface DaemonPermissionRequestMessage {
  type: "daemon:permission:request";
  payload: {
    requestId: string;
    deviceId: string;
    sessionId: string;
    toolName: string;
    toolInput: Record<string, unknown>;
    timeoutAt: string; // ISO timestamp
  };
}

export interface DaemonPostToolUseMessage {
  type: "daemon:tool:post";
  payload: {
    deviceId: string;
    sessionId: string;
    toolName: string;
    toolInput: Record<string, unknown>;
    toolOutput?: string;
  };
}

export interface DaemonNotificationMessage {
  type: "daemon:notification";
  payload: {
    deviceId: string;
    sessionId: string;
    message: string;
  };
}

// ── WebSocket Messages: Server → Daemon ──

export type ServerToDaemonMessage =
  | ServerRegisteredMessage
  | ServerPermissionResponseMessage
  | ServerPongMessage;

export interface ServerRegisteredMessage {
  type: "server:registered";
  payload: { deviceId: string };
}

export interface ServerPermissionResponseMessage {
  type: "server:permission:response";
  payload: {
    requestId: string;
    decision: "approve" | "deny";
  };
}

export interface ServerPongMessage {
  type: "server:pong";
}

// ── WebSocket Messages: Server ↔ Dashboard ──

export type ServerToDashboardMessage =
  | DashboardDevicesMessage
  | DashboardSessionsMessage
  | DashboardPermissionRequestsMessage
  | DashboardPermissionNewMessage
  | DashboardPermissionUpdatedMessage
  | DashboardToolUsageMessage
  | DashboardNotificationMessage
  | DashboardDeviceStatusMessage
  | DashboardSessionUpdateMessage;

export interface DashboardDevicesMessage {
  type: "dashboard:devices";
  payload: Device[];
}

export interface DashboardSessionsMessage {
  type: "dashboard:sessions";
  payload: Session[];
}

export interface DashboardPermissionRequestsMessage {
  type: "dashboard:permissions";
  payload: PermissionRequest[];
}

export interface DashboardPermissionNewMessage {
  type: "dashboard:permission:new";
  payload: PermissionRequest;
}

export interface DashboardPermissionUpdatedMessage {
  type: "dashboard:permission:updated";
  payload: PermissionRequest;
}

export interface DashboardToolUsageMessage {
  type: "dashboard:tool:usage";
  payload: ToolUsage;
}

export interface DashboardNotificationMessage {
  type: "dashboard:notification";
  payload: {
    deviceId: string;
    sessionId: string;
    message: string;
    timestamp: string;
  };
}

export interface DashboardDeviceStatusMessage {
  type: "dashboard:device:status";
  payload: { deviceId: string; status: "online" | "offline" };
}

export interface DashboardSessionUpdateMessage {
  type: "dashboard:session:update";
  payload: Session;
}

// ── Dashboard → Server ──

export type DashboardToServerMessage =
  | DashboardPermissionDecisionMessage
  | DashboardSubscribeMessage;

export interface DashboardPermissionDecisionMessage {
  type: "dashboard:permission:decide";
  payload: {
    requestId: string;
    decision: "approve" | "deny";
  };
}

export interface DashboardSubscribeMessage {
  type: "dashboard:subscribe";
}
