import WebSocket from "ws";
import type {
  DaemonToServerMessage,
  ServerToDaemonMessage,
} from "@agent-monitor/shared";
import {
  HEARTBEAT_INTERVAL_MS,
  WS_RECONNECT_INTERVAL_MS,
  WS_MAX_RECONNECT_INTERVAL_MS,
} from "@agent-monitor/shared";
import { resolvePendingRequest } from "./pending-requests.js";

let ws: WebSocket | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectDelay = WS_RECONNECT_INTERVAL_MS;
let deviceId: string = "";
let serverUrl: string = "";
let authToken: string = "";
let deviceName: string = "";
let hostname: string = "";
let platform: string = "";
let connected = false;

// Event buffer for messages sent while disconnected
const eventBuffer: DaemonToServerMessage[] = [];
const MAX_BUFFER_SIZE = 500;

export function isConnected(): boolean {
  return connected;
}

export function initWsClient(config: {
  serverUrl: string;
  deviceId: string;
  authToken: string;
  deviceName: string;
  hostname: string;
  platform: string;
}): void {
  deviceId = config.deviceId;
  serverUrl = config.serverUrl;
  authToken = config.authToken;
  deviceName = config.deviceName;
  hostname = config.hostname;
  platform = config.platform;
  connect();
}

function connect(): void {
  if (ws) {
    ws.removeAllListeners();
    ws.close();
  }

  console.log(`[ws] Connecting to ${serverUrl}...`);
  ws = new WebSocket(serverUrl);

  ws.on("open", () => {
    console.log("[ws] Connected");
    connected = true;
    reconnectDelay = WS_RECONNECT_INTERVAL_MS;

    // Register with server
    send({
      type: "daemon:register",
      payload: {
        deviceId,
        name: deviceName,
        hostname,
        platform,
        authToken,
      },
    });

    // Flush event buffer
    while (eventBuffer.length > 0) {
      const msg = eventBuffer.shift()!;
      sendRaw(msg);
    }

    // Start heartbeat
    startHeartbeat();
  });

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data.toString()) as ServerToDaemonMessage;
      handleServerMessage(msg);
    } catch (err) {
      console.error("[ws] Failed to parse message:", err);
    }
  });

  ws.on("close", () => {
    console.log("[ws] Disconnected");
    connected = false;
    stopHeartbeat();
    scheduleReconnect();
  });

  ws.on("error", (err) => {
    console.error("[ws] Error:", err.message);
    // Close event will fire after error, triggering reconnect
  });
}

function handleServerMessage(msg: ServerToDaemonMessage): void {
  switch (msg.type) {
    case "server:registered":
      console.log(`[ws] Registered as device ${msg.payload.deviceId}`);
      break;
    case "server:permission:response":
      resolvePendingRequest(msg.payload.requestId, msg.payload.decision);
      break;
    case "server:pong":
      // Heartbeat acknowledged
      break;
  }
}

function startHeartbeat(): void {
  stopHeartbeat();
  heartbeatTimer = setInterval(() => {
    send({ type: "daemon:heartbeat", payload: { deviceId } });
  }, HEARTBEAT_INTERVAL_MS);
}

function stopHeartbeat(): void {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function scheduleReconnect(): void {
  if (reconnectTimer) return;
  console.log(`[ws] Reconnecting in ${reconnectDelay / 1000}s...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    reconnectDelay = Math.min(
      reconnectDelay * 1.5,
      WS_MAX_RECONNECT_INTERVAL_MS,
    );
    connect();
  }, reconnectDelay);
}

function sendRaw(msg: DaemonToServerMessage): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

export function send(msg: DaemonToServerMessage): void {
  if (connected && ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  } else {
    // Buffer non-blocking events (not permission requests, those have their own timeout)
    if (msg.type !== "daemon:permission:request") {
      if (eventBuffer.length < MAX_BUFFER_SIZE) {
        eventBuffer.push(msg);
      }
    }
  }
}

export function closeWsClient(): void {
  stopHeartbeat();
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (ws) {
    ws.removeAllListeners();
    ws.close();
    ws = null;
  }
  connected = false;
}
