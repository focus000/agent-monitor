"use client";

import { Laptop, Wifi, WifiOff } from "lucide-react";
import type { Device } from "@agent-monitor/shared";
import { cn } from "@/lib/utils";

interface Props {
  device: Device;
}

export function DeviceCard({ device }: Props) {
  const isOnline = device.status === "online";

  return (
    <div className="border border-[var(--border)] rounded-lg p-4 bg-[var(--card)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Laptop className="w-5 h-5 text-[var(--muted-foreground)]" />
          <div>
            <p className="font-medium">{device.name}</p>
            <p className="text-sm text-[var(--muted-foreground)]">
              {device.hostname} &middot; {device.platform}
            </p>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 text-sm",
            isOnline ? "text-[var(--success)]" : "text-[var(--muted-foreground)]",
          )}
        >
          {isOnline ? (
            <Wifi className="w-4 h-4" />
          ) : (
            <WifiOff className="w-4 h-4" />
          )}
          {isOnline ? "Online" : "Offline"}
        </div>
      </div>
    </div>
  );
}
