"use client";

import { WsProvider } from "@/components/ws-provider";
import { useMonitorStore } from "@/stores/monitor-store";
import { DeviceCard } from "@/components/device-card";
import { useState } from "react";
import { Plus } from "lucide-react";

function DevicesContent() {
  const devices = useMonitorStore((s) => s.devices);
  const [showToken, setShowToken] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const generateToken = async () => {
    const resp = await fetch("/api/device-token", { method: "POST" });
    const data = await resp.json();
    setToken(data.token);
    setShowToken(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Devices</h2>
        <button
          onClick={generateToken}
          className="flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--primary)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Device
        </button>
      </div>

      {showToken && token && (
        <div className="border border-[var(--primary)] rounded-lg p-4 bg-[var(--primary)]/5">
          <p className="text-sm mb-2">
            Run this command on the target device:
          </p>
          <code className="block bg-[var(--background)] rounded p-3 text-sm font-mono break-all">
            npx @agent-monitor/daemon init --server
            ws://{typeof window !== "undefined" ? window.location.host : "SERVER"}
            /ws/daemon --token {token}
          </code>
          <p className="text-xs text-[var(--muted-foreground)] mt-2">
            Then start the daemon:{" "}
            <code className="bg-[var(--muted)] px-1 rounded">
              npx @agent-monitor/daemon start
            </code>
          </p>
          <button
            onClick={() => setShowToken(false)}
            className="mt-2 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-3">
        {devices.map((d) => (
          <DeviceCard key={d.id} device={d} />
        ))}
      </div>

      {devices.length === 0 && (
        <p className="text-center py-8 text-[var(--muted-foreground)]">
          No devices registered yet.
        </p>
      )}
    </div>
  );
}

export default function DevicesPage() {
  return (
    <WsProvider>
      <DevicesContent />
    </WsProvider>
  );
}
