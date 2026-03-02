"use client";

import { WsProvider } from "@/components/ws-provider";
import { useMonitorStore } from "@/stores/monitor-store";
import { SessionCard } from "@/components/session-card";

function SessionsContent() {
  const sessions = useMonitorStore((s) => s.sessions);
  const devices = useMonitorStore((s) => s.devices);
  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));

  const sorted = [...sessions].sort((a, b) => {
    // Active sessions first, then by start time descending
    if (a.status !== b.status) return a.status === "active" ? -1 : 1;
    return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Sessions</h2>
      <div className="space-y-3">
        {sorted.map((s) => (
          <SessionCard
            key={s.id}
            session={s}
            deviceName={deviceMap.get(s.deviceId)}
          />
        ))}
      </div>
      {sessions.length === 0 && (
        <p className="text-center py-8 text-[var(--muted-foreground)]">
          No sessions recorded yet.
        </p>
      )}
    </div>
  );
}

export default function SessionsPage() {
  return (
    <WsProvider>
      <SessionsContent />
    </WsProvider>
  );
}
