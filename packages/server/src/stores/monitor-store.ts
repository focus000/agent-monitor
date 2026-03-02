"use client";

import { create } from "zustand";
import type {
  Device,
  Session,
  PermissionRequest,
  ToolUsage,
} from "@agent-monitor/shared";

interface Notification {
  deviceId: string;
  sessionId: string;
  message: string;
  timestamp: string;
}

interface MonitorState {
  devices: Device[];
  sessions: Session[];
  pendingPermissions: PermissionRequest[];
  recentToolUsages: ToolUsage[];
  notifications: Notification[];
  connected: boolean;

  // Actions
  setDevices: (devices: Device[]) => void;
  setSessions: (sessions: Session[]) => void;
  setPendingPermissions: (permissions: PermissionRequest[]) => void;
  updateDeviceStatus: (deviceId: string, status: "online" | "offline") => void;
  updateSession: (session: Session) => void;
  addPermissionRequest: (req: PermissionRequest) => void;
  updatePermissionRequest: (req: PermissionRequest) => void;
  addToolUsage: (usage: ToolUsage) => void;
  addNotification: (n: Notification) => void;
  setConnected: (connected: boolean) => void;
}

export const useMonitorStore = create<MonitorState>((set) => ({
  devices: [],
  sessions: [],
  pendingPermissions: [],
  recentToolUsages: [],
  notifications: [],
  connected: false,

  setDevices: (devices) => set({ devices }),
  setSessions: (sessions) => set({ sessions }),
  setPendingPermissions: (permissions) =>
    set({ pendingPermissions: permissions }),
  setConnected: (connected) => set({ connected }),

  updateDeviceStatus: (deviceId, status) =>
    set((state) => ({
      devices: state.devices.map((d) =>
        d.id === deviceId ? { ...d, status } : d,
      ),
    })),

  updateSession: (session) =>
    set((state) => {
      const existing = state.sessions.find((s) => s.id === session.id);
      if (existing) {
        return {
          sessions: state.sessions.map((s) =>
            s.id === session.id ? session : s,
          ),
        };
      }
      return { sessions: [...state.sessions, session] };
    }),

  addPermissionRequest: (req) =>
    set((state) => ({
      pendingPermissions: [req, ...state.pendingPermissions],
    })),

  updatePermissionRequest: (req) =>
    set((state) => ({
      pendingPermissions: state.pendingPermissions.filter(
        (p) => p.id !== req.id,
      ),
    })),

  addToolUsage: (usage) =>
    set((state) => ({
      recentToolUsages: [usage, ...state.recentToolUsages].slice(0, 100),
    })),

  addNotification: (n) =>
    set((state) => ({
      notifications: [n, ...state.notifications].slice(0, 100),
    })),
}));
