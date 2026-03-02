"use client";

import { MessageSquare, CheckCircle } from "lucide-react";
import type { Session } from "@agent-monitor/shared";
import { cn } from "@/lib/utils";

interface Props {
  session: Session;
  deviceName?: string;
}

export function SessionCard({ session, deviceName }: Props) {
  const isActive = session.status === "active";

  return (
    <div className="border border-[var(--border)] rounded-lg p-4 bg-[var(--card)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare
            className={cn(
              "w-5 h-5",
              isActive
                ? "text-[var(--success)]"
                : "text-[var(--muted-foreground)]",
            )}
          />
          <div>
            <p className="font-medium text-sm font-mono">
              {session.projectPath}
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              {deviceName && `${deviceName} · `}
              {session.model || "unknown model"} · Started{" "}
              {new Date(session.startedAt).toLocaleString()}
            </p>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 text-sm",
            isActive
              ? "text-[var(--success)]"
              : "text-[var(--muted-foreground)]",
          )}
        >
          {isActive ? (
            <>
              <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
              Active
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Ended
            </>
          )}
        </div>
      </div>
    </div>
  );
}
