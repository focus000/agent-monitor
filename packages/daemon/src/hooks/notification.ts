import { notificationSchema } from "@agent-monitor/shared";
import { send } from "../ws-client.js";

export function handleNotification(
  body: unknown,
  deviceId: string,
): { status: number; body: object } {
  const parsed = notificationSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid payload" } };
  }

  send({
    type: "daemon:notification",
    payload: {
      deviceId,
      sessionId: parsed.data.session_id,
      message: parsed.data.message,
    },
  });

  return { status: 200, body: {} };
}
