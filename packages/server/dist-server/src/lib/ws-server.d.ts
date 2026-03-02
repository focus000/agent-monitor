import type { Server } from "node:http";
import type { ServerToDashboardMessage } from "@agent-monitor/shared";
export declare function setupDaemonWs(server: Server): void;
export declare function broadcastToDashboard(msg: ServerToDashboardMessage): void;
export declare function sendPermissionResponseToDaemon(deviceId: string, requestId: string, decision: "approve" | "deny"): boolean;
//# sourceMappingURL=ws-server.d.ts.map