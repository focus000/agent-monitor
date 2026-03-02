import { WebSocketServer, WebSocket } from "ws";
import { createHash } from "node:crypto";
import { db } from "./db";
import { devices, sessions, toolUsages } from "@agent-monitor/shared";
import { eq } from "drizzle-orm";
import { HEARTBEAT_TIMEOUT_MS, } from "@agent-monitor/shared";
import { createPermissionRequest, getPendingPermissions, resolvePermissionRequest, timeoutExpiredPermissions, } from "./permission-manager";
import { notifyPermissionRequest } from "./notification-service";
// Daemon connections indexed by deviceId
const daemonConnections = new Map();
// Dashboard connections
const dashboardConnections = new Set();
// Heartbeat tracking
const lastHeartbeat = new Map();
export function setupDaemonWs(server) {
    const wss = new WebSocketServer({ noServer: true });
    server.on("upgrade", (req, socket, head) => {
        const url = new URL(req.url || "/", `http://${req.headers.host}`);
        if (url.pathname === "/ws/daemon") {
            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit("connection", ws, req);
            });
        }
        else if (url.pathname === "/ws/dashboard") {
            getDashboardWss().handleUpgrade(req, socket, head, (ws) => {
                getDashboardWss().emit("connection", ws, req);
            });
        }
        else {
            socket.destroy();
        }
    });
    wss.on("connection", (ws) => {
        let deviceId = null;
        ws.on("message", async (data) => {
            try {
                const msg = JSON.parse(data.toString());
                deviceId = await handleDaemonMessage(ws, msg, deviceId);
            }
            catch (err) {
                console.error("[ws-daemon] Parse error:", err);
            }
        });
        ws.on("close", () => {
            if (deviceId) {
                daemonConnections.delete(deviceId);
                lastHeartbeat.delete(deviceId);
                markDeviceOffline(deviceId);
                broadcastToDashboard({
                    type: "dashboard:device:status",
                    payload: { deviceId, status: "offline" },
                });
                console.log(`[ws-daemon] Device ${deviceId} disconnected`);
            }
        });
    });
    // Check for stale heartbeats and expired permissions periodically
    setInterval(() => {
        const now = Date.now();
        for (const [id, ts] of lastHeartbeat) {
            if (now - ts > HEARTBEAT_TIMEOUT_MS) {
                const conn = daemonConnections.get(id);
                if (conn)
                    conn.close();
            }
        }
        timeoutExpiredPermissions();
    }, 15_000);
}
async function handleDaemonMessage(ws, msg, currentDeviceId) {
    switch (msg.type) {
        case "daemon:register": {
            const { deviceId, name, hostname, platform, authToken } = msg.payload;
            const tokenHash = hashToken(authToken);
            // Upsert device
            const existing = db
                .select()
                .from(devices)
                .where(eq(devices.id, deviceId))
                .get();
            const now = new Date().toISOString();
            if (existing) {
                db.update(devices)
                    .set({
                    name,
                    hostname,
                    platform,
                    status: "online",
                    lastHeartbeat: now,
                    authTokenHash: tokenHash,
                })
                    .where(eq(devices.id, deviceId))
                    .run();
            }
            else {
                db.insert(devices)
                    .values({
                    id: deviceId,
                    name,
                    hostname,
                    platform,
                    status: "online",
                    lastHeartbeat: now,
                    authTokenHash: tokenHash,
                })
                    .run();
            }
            daemonConnections.set(deviceId, ws);
            lastHeartbeat.set(deviceId, Date.now());
            sendToDaemon(ws, {
                type: "server:registered",
                payload: { deviceId },
            });
            broadcastToDashboard({
                type: "dashboard:device:status",
                payload: { deviceId, status: "online" },
            });
            console.log(`[ws-daemon] Device registered: ${deviceId} (${name})`);
            return deviceId;
        }
        case "daemon:heartbeat": {
            const { deviceId } = msg.payload;
            lastHeartbeat.set(deviceId, Date.now());
            db.update(devices)
                .set({
                lastHeartbeat: new Date().toISOString(),
                status: "online",
            })
                .where(eq(devices.id, deviceId))
                .run();
            sendToDaemon(ws, { type: "server:pong" });
            return currentDeviceId || deviceId;
        }
        case "daemon:session:start": {
            const { deviceId, sessionId, projectPath, model } = msg.payload;
            const now = new Date().toISOString();
            const existing = db
                .select()
                .from(sessions)
                .where(eq(sessions.id, sessionId))
                .get();
            if (!existing) {
                db.insert(sessions)
                    .values({
                    id: sessionId,
                    deviceId,
                    projectPath,
                    model: model ?? null,
                    status: "active",
                    startedAt: now,
                })
                    .run();
            }
            const session = db
                .select()
                .from(sessions)
                .where(eq(sessions.id, sessionId))
                .get();
            if (session) {
                broadcastToDashboard({
                    type: "dashboard:session:update",
                    payload: session,
                });
            }
            return currentDeviceId;
        }
        case "daemon:session:end": {
            const { sessionId } = msg.payload;
            const now = new Date().toISOString();
            db.update(sessions)
                .set({ status: "ended", endedAt: now })
                .where(eq(sessions.id, sessionId))
                .run();
            const session = db
                .select()
                .from(sessions)
                .where(eq(sessions.id, sessionId))
                .get();
            if (session) {
                broadcastToDashboard({
                    type: "dashboard:session:update",
                    payload: session,
                });
            }
            return currentDeviceId;
        }
        case "daemon:permission:request": {
            const { requestId, deviceId, sessionId, toolName, toolInput, timeoutAt } = msg.payload;
            const permReq = createPermissionRequest({
                id: requestId,
                sessionId,
                deviceId,
                toolName,
                toolInput,
                timeoutAt,
            });
            broadcastToDashboard({
                type: "dashboard:permission:new",
                payload: permReq,
            });
            // Get device name for notification
            const device = db
                .select()
                .from(devices)
                .where(eq(devices.id, deviceId))
                .get();
            const deviceName = device?.name || deviceId;
            // Fire-and-forget notification
            notifyPermissionRequest(permReq, deviceName).catch((err) => console.error("[notify] Error:", err));
            return currentDeviceId;
        }
        case "daemon:tool:post": {
            const { deviceId, sessionId, toolName, toolInput, toolOutput } = msg.payload;
            const now = new Date().toISOString();
            // Ensure session exists
            const existingSession = db
                .select()
                .from(sessions)
                .where(eq(sessions.id, sessionId))
                .get();
            if (!existingSession) {
                db.insert(sessions)
                    .values({
                    id: sessionId,
                    deviceId,
                    projectPath: "(unknown)",
                    status: "active",
                    startedAt: now,
                })
                    .run();
            }
            const result = db
                .insert(toolUsages)
                .values({
                sessionId,
                toolName,
                toolInput: JSON.stringify(toolInput),
                output: toolOutput ?? null,
                status: "success",
                createdAt: now,
            })
                .returning()
                .get();
            broadcastToDashboard({
                type: "dashboard:tool:usage",
                payload: result,
            });
            return currentDeviceId;
        }
        case "daemon:notification": {
            const { deviceId, sessionId, message } = msg.payload;
            broadcastToDashboard({
                type: "dashboard:notification",
                payload: {
                    deviceId,
                    sessionId,
                    message,
                    timestamp: new Date().toISOString(),
                },
            });
            return currentDeviceId;
        }
    }
    return currentDeviceId;
}
// ── Dashboard WebSocket ──
let dashboardWss = null;
function getDashboardWss() {
    if (!dashboardWss) {
        dashboardWss = new WebSocketServer({ noServer: true });
        dashboardWss.on("connection", (ws) => {
            dashboardConnections.add(ws);
            console.log("[ws-dashboard] Client connected");
            // Send initial state
            sendInitialState(ws);
            ws.on("message", (data) => {
                try {
                    const msg = JSON.parse(data.toString());
                    handleDashboardMessage(ws, msg);
                }
                catch (err) {
                    console.error("[ws-dashboard] Parse error:", err);
                }
            });
            ws.on("close", () => {
                dashboardConnections.delete(ws);
                console.log("[ws-dashboard] Client disconnected");
            });
        });
    }
    return dashboardWss;
}
function sendInitialState(ws) {
    const allDevices = db.select().from(devices).all();
    const allSessions = db.select().from(sessions).all();
    const pending = getPendingPermissions();
    ws.send(JSON.stringify({
        type: "dashboard:devices",
        payload: allDevices,
    }));
    ws.send(JSON.stringify({
        type: "dashboard:sessions",
        payload: allSessions,
    }));
    ws.send(JSON.stringify({
        type: "dashboard:permissions",
        payload: pending,
    }));
}
function handleDashboardMessage(ws, msg) {
    switch (msg.type) {
        case "dashboard:permission:decide": {
            const { requestId, decision } = msg.payload;
            const updated = resolvePermissionRequest(requestId, decision);
            if (updated) {
                // Forward to daemon
                const daemonWs = daemonConnections.get(updated.deviceId);
                if (daemonWs && daemonWs.readyState === WebSocket.OPEN) {
                    const daemonDecision = decision === "approved" ? "approve" : "deny";
                    sendToDaemon(daemonWs, {
                        type: "server:permission:response",
                        payload: {
                            requestId,
                            decision: daemonDecision,
                        },
                    });
                }
                // Notify all dashboards
                broadcastToDashboard({
                    type: "dashboard:permission:updated",
                    payload: updated,
                });
            }
            break;
        }
        case "dashboard:subscribe":
            // Already handled on connection
            break;
    }
}
// ── Helpers ──
function sendToDaemon(ws, msg) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(msg));
    }
}
export function broadcastToDashboard(msg) {
    const data = JSON.stringify(msg);
    for (const ws of dashboardConnections) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(data);
        }
    }
}
export function sendPermissionResponseToDaemon(deviceId, requestId, decision) {
    const ws = daemonConnections.get(deviceId);
    if (ws && ws.readyState === WebSocket.OPEN) {
        sendToDaemon(ws, {
            type: "server:permission:response",
            payload: { requestId, decision },
        });
        return true;
    }
    return false;
}
function markDeviceOffline(deviceId) {
    db.update(devices)
        .set({ status: "offline" })
        .where(eq(devices.id, deviceId))
        .run();
}
function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}
//# sourceMappingURL=ws-server.js.map