import type { PermissionRequest } from "@agent-monitor/shared";
export declare function createPermissionRequest(data: {
    id: string;
    sessionId: string;
    deviceId: string;
    toolName: string;
    toolInput: Record<string, unknown>;
    timeoutAt: string;
}): PermissionRequest;
export declare function resolvePermissionRequest(requestId: string, decision: "approved" | "denied"): PermissionRequest | null;
export declare function getPendingPermissions(): PermissionRequest[];
export declare function getRecentPermissions(limit?: number): PermissionRequest[];
export declare function timeoutExpiredPermissions(): string[];
//# sourceMappingURL=permission-manager.d.ts.map