"use client";

import { WsProvider } from "@/components/ws-provider";
import { useMonitorStore } from "@/stores/monitor-store";
import { DeviceCard } from "@/components/device-card";
import { PermissionCard } from "@/components/permission-card";
import { Laptop, MessageSquare, ShieldCheck, Activity } from "lucide-react";

function OverviewContent() {
  const devices = useMonitorStore((s) => s.devices);
  const sessions = useMonitorStore((s) => s.sessions);
  const pending = useMonitorStore((s) => s.pendingPermissions);
  const toolUsages = useMonitorStore((s) => s.recentToolUsages);
  const notifications = useMonitorStore((s) => s.notifications);

  const onlineDevices = devices.filter((d) => d.status === "online");
  const activeSessions = sessions.filter((s) => s.status === "active");

  const deviceMap = new Map(devices.map((d) => [d.id, d.name]));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Overview</h2>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<Laptop className="w-5 h-5" />}
          label="Devices Online"
          value={onlineDevices.length}
          total={devices.length}
        />
        <StatCard
          icon={<MessageSquare className="w-5 h-5" />}
          label="Active Sessions"
          value={activeSessions.length}
          total={sessions.length}
        />
        <StatCard
          icon={<ShieldCheck className="w-5 h-5" />}
          label="Pending Approvals"
          value={pending.length}
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          label="Recent Tool Calls"
          value={toolUsages.length}
        />
      </div>

      {/* Pending Permissions */}
      {pending.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold mb-3">
            Pending Approvals ({pending.length})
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

      {/* Online Devices */}
      {onlineDevices.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold mb-3">Online Devices</h3>
          <div className="grid grid-cols-2 gap-3">
            {onlineDevices.map((d) => (
              <DeviceCard key={d.id} device={d} />
            ))}
          </div>
        </section>
      )}

      {/* Recent Activity */}
      {(notifications.length > 0 || toolUsages.length > 0) && (
        <section>
          <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
          <div className="space-y-2">
            {notifications.slice(0, 10).map((n, i) => (
              <div
                key={i}
                className="text-sm text-[var(--muted-foreground)] border-l-2 border-[var(--primary)] pl-3 py-1"
              >
                <span className="text-[var(--foreground)]">{n.message}</span>
                <span className="ml-2 text-xs">
                  {new Date(n.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
            {toolUsages.slice(0, 10).map((t, i) => (
              <div
                key={`tool-${i}`}
                className="text-sm text-[var(--muted-foreground)] border-l-2 border-[var(--muted)] pl-3 py-1"
              >
                <span className="font-mono text-[var(--foreground)]">
                  {t.toolName}
                </span>
                <span className="ml-2 text-xs">
                  {new Date(t.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {devices.length === 0 && (
        <div className="text-center py-16 text-[var(--muted-foreground)]">
          <Laptop className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No devices connected yet</p>
          <p className="text-sm mt-2">
            Run{" "}
            <code className="bg-[var(--muted)] px-2 py-1 rounded">
              agent-monitor-daemon init --server ws://this-server:3000/ws/daemon --token YOUR_TOKEN
            </code>{" "}
            on a device to get started.
          </p>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  total,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  total?: number;
}) {
  return (
    <div className="border border-[var(--border)] rounded-lg p-4 bg-[var(--card)]">
      <div className="flex items-center gap-2 text-[var(--muted-foreground)] mb-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <p className="text-2xl font-bold">
        {value}
        {total !== undefined && (
          <span className="text-sm text-[var(--muted-foreground)] font-normal">
            {" "}
            / {total}
          </span>
        )}
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <WsProvider>
      <OverviewContent />
    </WsProvider>
  );
}
