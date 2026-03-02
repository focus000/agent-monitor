"use client";

import { useEffect, useRef, useCallback } from "react";
import { useMonitorStore } from "@/stores/monitor-store";
import type { ServerToDashboardMessage } from "@agent-monitor/shared";

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    setDevices,
    setSessions,
    setPendingPermissions,
    updateDeviceStatus,
    updateSession,
    addPermissionRequest,
    updatePermissionRequest,
    addToolUsage,
    addNotification,
    setConnected,
  } = useMonitorStore();

  const connect = useCallback(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/dashboard`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({ type: "dashboard:subscribe" }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as ServerToDashboardMessage;

        switch (msg.type) {
          case "dashboard:devices":
            setDevices(msg.payload);
            break;
          case "dashboard:sessions":
            setSessions(msg.payload);
            break;
          case "dashboard:permissions":
            setPendingPermissions(msg.payload);
            break;
          case "dashboard:device:status":
            updateDeviceStatus(msg.payload.deviceId, msg.payload.status);
            break;
          case "dashboard:session:update":
            updateSession(msg.payload);
            break;
          case "dashboard:permission:new":
            addPermissionRequest(msg.payload);
            break;
          case "dashboard:permission:updated":
            updatePermissionRequest(msg.payload);
            break;
          case "dashboard:tool:usage":
            addToolUsage(msg.payload);
            break;
          case "dashboard:notification":
            addNotification(msg.payload);
            break;
        }
      } catch (err) {
        console.error("[ws] Parse error:", err);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      reconnectTimerRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [
    setDevices,
    setSessions,
    setPendingPermissions,
    updateDeviceStatus,
    updateSession,
    addPermissionRequest,
    updatePermissionRequest,
    addToolUsage,
    addNotification,
    setConnected,
  ]);

  const sendDecision = useCallback(
    (requestId: string, decision: "approve" | "deny") => {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "dashboard:permission:decide",
            payload: {
              requestId,
              decision: decision === "approve" ? "approved" : "denied",
            },
          }),
        );
      }
    },
    [],
  );

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { sendDecision };
}
