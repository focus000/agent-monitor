"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, ShieldX, Clock, CheckCircle, XCircle } from "lucide-react";
import type { PermissionRequest } from "@agent-monitor/shared";
import { useWs } from "./ws-provider";
import { cn } from "@/lib/utils";

interface Props {
  request: PermissionRequest;
  deviceName?: string;
}

export function PermissionCard({ request, deviceName }: Props) {
  const { sendDecision } = useWs();
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    const update = () => {
      const remaining = Math.max(
        0,
        new Date(request.timeoutAt).getTime() - Date.now(),
      );
      setTimeLeft(remaining);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [request.timeoutAt]);

  const isPending = request.status === "pending";
  const seconds = Math.ceil(timeLeft / 1000);

  let toolInput: string;
  try {
    const parsed = JSON.parse(request.toolInput);
    toolInput = JSON.stringify(parsed, null, 2);
  } catch {
    toolInput = request.toolInput;
  }

  return (
    <div
      className={cn(
        "border rounded-lg p-4 space-y-3",
        isPending
          ? "border-[var(--warning)] bg-[var(--warning)]/5"
          : "border-[var(--border)] bg-[var(--card)]",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isPending ? (
            <Clock className="w-4 h-4 text-[var(--warning)]" />
          ) : request.status === "approved" ? (
            <CheckCircle className="w-4 h-4 text-[var(--success)]" />
          ) : (
            <XCircle className="w-4 h-4 text-[var(--destructive)]" />
          )}
          <span className="font-medium">{request.toolName}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          {deviceName && <span>{deviceName}</span>}
          {isPending && (
            <span
              className={cn(
                "font-mono",
                seconds < 30
                  ? "text-[var(--destructive)]"
                  : "text-[var(--warning)]",
              )}
            >
              {seconds}s
            </span>
          )}
          {!isPending && (
            <span className="capitalize">{request.status}</span>
          )}
        </div>
      </div>

      <pre className="text-xs bg-[var(--background)] rounded p-3 overflow-x-auto max-h-40 overflow-y-auto">
        {toolInput}
      </pre>

      {isPending && timeLeft > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => sendDecision(request.id, "approve")}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[var(--success)] text-white font-medium hover:opacity-90 transition-opacity"
          >
            <ShieldCheck className="w-4 h-4" />
            Approve
          </button>
          <button
            onClick={() => sendDecision(request.id, "deny")}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[var(--destructive)] text-white font-medium hover:opacity-90 transition-opacity"
          >
            <ShieldX className="w-4 h-4" />
            Deny
          </button>
        </div>
      )}
    </div>
  );
}
