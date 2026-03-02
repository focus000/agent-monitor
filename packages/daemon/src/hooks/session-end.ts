import type { SessionEndHookInput } from "@agent-monitor/shared";
import { sessionEndSchema } from "@agent-monitor/shared";
import { send } from "../ws-client.js";

export function handleSessionEnd(
  body: unknown,
  deviceId: string,
): { status: number; body: object } {
  const parsed = sessionEndSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid payload" } };
  }

  const input: SessionEndHookInput = parsed.data;

  send({
    type: "daemon:session:end",
    payload: {
      deviceId,
      sessionId: input.session_id,
    },
  });

  return { status: 200, body: {} };
}
