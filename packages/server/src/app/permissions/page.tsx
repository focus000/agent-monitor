"use client";

import { WsProvider } from "@/components/ws-provider";
import { useMonitorStore } from "@/stores/monitor-store";
import { PermissionCard } from "@/components/permission-card";
import { useEffect, useState } from "react";
import type { PermissionRequest } from "@agent-monitor/shared";

function PermissionsContent() {
  const pending = useMonitorStore((s) => s.pendingPermissions);
  const devices = useMonitorStore((s) => s.devices);
  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));
  const [history, setHistory] = useState<PermissionRequest[]>([]);

  useEffect(() => {
    fetch("/api/permissions")
      .then((r) => r.json())
      .then(setHistory)
      .catch(console.error);
  }, []);

  const resolvedHistory = history.filter((h) => h.status !== "pending");

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Permissions</h2>

      {pending.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold mb-3">
            Pending ({pending.length})
          </h3>
          <div className="space-y-3">
            {pending.map((p) => (
              <PermissionCard
                key={p.id}
                request={p}
                deviceName={deviceMap.get(p.deviceId)}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="text-lg font-semibold mb-3">History</h3>
        <div className="space-y-3">
          {resolvedHistory.map((p) => (
            <PermissionCard
              key={p.id}
              request={p}
              deviceName={deviceMap.get(p.deviceId)}
            />
          ))}
          {resolvedHistory.length === 0 && (
            <p className="text-[var(--muted-foreground)] text-sm">
              No permission history yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default function PermissionsPage() {
  return (
    <WsProvider>
      <PermissionsContent />
    </WsProvider>
  );
}
