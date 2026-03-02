import type { PermissionRequestHookOutput } from "@agent-monitor/shared";

interface PendingRequest {
  requestId: string;
  resolve: (value: PermissionRequestHookOutput) => void;
  timer: ReturnType<typeof setTimeout>;
}

const pending = new Map<string, PendingRequest>();

export function addPendingRequest(
  requestId: string,
  timeoutMs: number,
): Promise<PermissionRequestHookOutput> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(requestId);
      // Timeout: return empty object so Claude Code falls back to local dialog
      resolve({});
    }, timeoutMs);

    pending.set(requestId, { requestId, resolve, timer });
  });
}

export function resolvePendingRequest(
  requestId: string,
  decision: "approve" | "deny",
): boolean {
  const req = pending.get(requestId);
  if (!req) return false;

  clearTimeout(req.timer);
  pending.delete(requestId);
  req.resolve({ decision });
  return true;
}

export function getPendingCount(): number {
  return pending.size;
}

export function clearAllPending(): void {
  for (const [id, req] of pending) {
    clearTimeout(req.timer);
    req.resolve({});
  }
  pending.clear();
}
