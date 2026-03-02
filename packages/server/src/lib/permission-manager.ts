import { db } from "./db";
import {
  permissionRequests,
  sessions,
  devices,
} from "@agent-monitor/shared";
import { eq, and } from "drizzle-orm";
import type { PermissionRequest } from "@agent-monitor/shared";

export function createPermissionRequest(data: {
  id: string;
  sessionId: string;
  deviceId: string;
  toolName: string;
  toolInput: Record<string, unknown>;
  timeoutAt: string;
}): PermissionRequest {
  const now = new Date().toISOString();

  // Ensure session exists (upsert pattern)
  const existingSession = db
    .select()
    .from(sessions)
    .where(eq(sessions.id, data.sessionId))
    .get();

  if (!existingSession) {
    db.insert(sessions)
      .values({
        id: data.sessionId,
        deviceId: data.deviceId,
        projectPath: "(unknown)",
        status: "active",
        startedAt: now,
      })
      .run();
  }

  const row = {
    id: data.id,
    sessionId: data.sessionId,
    deviceId: data.deviceId,
    toolName: data.toolName,
    toolInput: JSON.stringify(data.toolInput),
    status: "pending" as const,
    createdAt: now,
    timeoutAt: data.timeoutAt,
    resolvedAt: null,
  };

  db.insert(permissionRequests).values(row).run();

  return row;
}

export function resolvePermissionRequest(
  requestId: string,
  decision: "approved" | "denied",
): PermissionRequest | null {
  const now = new Date().toISOString();
  const status = decision;

  db.update(permissionRequests)
    .set({ status, resolvedAt: now })
    .where(
      and(
        eq(permissionRequests.id, requestId),
        eq(permissionRequests.status, "pending"),
      ),
    )
    .run();

  return db
    .select()
    .from(permissionRequests)
    .where(eq(permissionRequests.id, requestId))
    .get() as PermissionRequest | undefined ?? null;
}

export function getPendingPermissions(): PermissionRequest[] {
  return db
    .select()
    .from(permissionRequests)
    .where(eq(permissionRequests.status, "pending"))
    .all() as PermissionRequest[];
}

export function getRecentPermissions(limit = 50): PermissionRequest[] {
  return db
    .select()
    .from(permissionRequests)
    .orderBy(permissionRequests.createdAt)
    .limit(limit)
    .all() as PermissionRequest[];
}

export function timeoutExpiredPermissions(): string[] {
  const now = new Date().toISOString();
  const expired = db
    .select()
    .from(permissionRequests)
    .where(eq(permissionRequests.status, "pending"))
    .all()
    .filter((r) => r.timeoutAt < now);

  const ids: string[] = [];
  for (const r of expired) {
    db.update(permissionRequests)
      .set({ status: "timeout", resolvedAt: now })
      .where(eq(permissionRequests.id, r.id))
      .run();
    ids.push(r.id);
  }

  return ids;
}
