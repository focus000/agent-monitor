import { db } from "./db";
import { permissionRequests, sessions, } from "@agent-monitor/shared";
import { eq, and } from "drizzle-orm";
export function createPermissionRequest(data) {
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
        status: "pending",
        createdAt: now,
        timeoutAt: data.timeoutAt,
        resolvedAt: null,
    };
    db.insert(permissionRequests).values(row).run();
    return row;
}
export function resolvePermissionRequest(requestId, decision) {
    const now = new Date().toISOString();
    const status = decision;
    db.update(permissionRequests)
        .set({ status, resolvedAt: now })
        .where(and(eq(permissionRequests.id, requestId), eq(permissionRequests.status, "pending")))
        .run();
    return db
        .select()
        .from(permissionRequests)
        .where(eq(permissionRequests.id, requestId))
        .get() ?? null;
}
export function getPendingPermissions() {
    return db
        .select()
        .from(permissionRequests)
        .where(eq(permissionRequests.status, "pending"))
        .all();
}
export function getRecentPermissions(limit = 50) {
    return db
        .select()
        .from(permissionRequests)
        .orderBy(permissionRequests.createdAt)
        .limit(limit)
        .all();
}
export function timeoutExpiredPermissions() {
    const now = new Date().toISOString();
    const expired = db
        .select()
        .from(permissionRequests)
        .where(eq(permissionRequests.status, "pending"))
        .all()
        .filter((r) => r.timeoutAt < now);
    const ids = [];
    for (const r of expired) {
        db.update(permissionRequests)
            .set({ status: "timeout", resolvedAt: now })
            .where(eq(permissionRequests.id, r.id))
            .run();
        ids.push(r.id);
    }
    return ids;
}
//# sourceMappingURL=permission-manager.js.map