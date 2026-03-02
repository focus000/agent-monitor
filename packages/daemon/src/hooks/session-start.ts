import type { SessionStartHookInput } from "@agent-monitor/shared";
import { sessionStartSchema } from "@agent-monitor/shared";
import { send, isConnected } from "../ws-client.js";

export function handleSessionStart(
  body: unknown,
  deviceId: string,
): { status: number; body: object } {
  const parsed = sessionStartSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid payload" } };
  }

  const input: SessionStartHookInput = parsed.data;

  send({
    type: "daemon:session:start",
    payload: {
      deviceId,
      sessionId: input.session_id,
      projectPath: input.project_path,
      model: input.model,
    },
  });

  return { status: 200, body: {} };
}
