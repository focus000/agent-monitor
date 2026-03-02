import Fastify from "fastify";
import { DAEMON_HOST } from "@agent-monitor/shared";
import { handleSessionStart } from "./hooks/session-start.js";
import { handleSessionEnd } from "./hooks/session-end.js";
import { handlePermissionRequest } from "./hooks/permission-request.js";
import { handlePostToolUse } from "./hooks/post-tool-use.js";
import { handleNotification } from "./hooks/notification.js";

export async function startHttpServer(port: number, deviceId: string) {
  const app = Fastify({ logger: false });

  // Health check
  app.get("/health", async () => ({ status: "ok", deviceId }));

  // Hook endpoints
  app.post("/hooks/session-start", async (req, reply) => {
    const result = handleSessionStart(req.body, deviceId);
    reply.status(result.status).send(result.body);
  });

  app.post("/hooks/session-end", async (req, reply) => {
    const result = handleSessionEnd(req.body, deviceId);
    reply.status(result.status).send(result.body);
  });

  app.post("/hooks/permission-request", async (req, reply) => {
    // This handler is async and blocks until approval/denial/timeout
    const result = await handlePermissionRequest(req.body, deviceId);
    reply.status(result.status).send(result.body);
  });

  app.post("/hooks/post-tool-use", async (req, reply) => {
    const result = handlePostToolUse(req.body, deviceId);
    reply.status(result.status).send(result.body);
  });

  app.post("/hooks/notification", async (req, reply) => {
    const result = handleNotification(req.body, deviceId);
    reply.status(result.status).send(result.body);
  });

  await app.listen({ port, host: DAEMON_HOST });
  console.log(`[daemon] HTTP server listening on ${DAEMON_HOST}:${port}`);

  return app;
}
