import { postToolUseSchema } from "@agent-monitor/shared";
import { send } from "../ws-client.js";

export function handlePostToolUse(
  body: unknown,
  deviceId: string,
): { status: number; body: object } {
  const parsed = postToolUseSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid payload" } };
  }

  send({
    type: "daemon:tool:post",
    payload: {
      deviceId,
      sessionId: parsed.data.session_id,
      toolName: parsed.data.tool_name,
      toolInput: parsed.data.tool_input,
      toolOutput: parsed.data.tool_output,
    },
  });

  return { status: 200, body: {} };
}
