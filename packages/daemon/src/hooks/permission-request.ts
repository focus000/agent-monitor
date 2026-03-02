import { nanoid } from "nanoid";
import {
  permissionRequestSchema,
  EFFECTIVE_TIMEOUT_MS,
} from "@agent-monitor/shared";
import type { PermissionRequestHookOutput } from "@agent-monitor/shared";
import { send, isConnected } from "../ws-client.js";
import { addPendingRequest } from "../pending-requests.js";

export async function handlePermissionRequest(
  body: unknown,
  deviceId: string,
): Promise<{ status: number; body: PermissionRequestHookOutput }> {
  const parsed = permissionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: {} };
  }

  // If server is not connected, fall back to local dialog immediately
  if (!isConnected()) {
    return { status: 200, body: {} };
  }

  const requestId = nanoid();
  const timeoutAt = new Date(Date.now() + EFFECTIVE_TIMEOUT_MS).toISOString();

  // Forward to server via WebSocket
  send({
    type: "daemon:permission:request",
    payload: {
      requestId,
      deviceId,
      sessionId: parsed.data.session_id,
      toolName: parsed.data.tool_name,
      toolInput: parsed.data.tool_input,
      timeoutAt,
    },
  });

  // Block until server responds or timeout
  const result = await addPendingRequest(requestId, EFFECTIVE_TIMEOUT_MS);

  return { status: 200, body: result };
}
