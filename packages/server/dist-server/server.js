import { createServer } from "node:http";
import next from "next";
import { parse } from "node:url";
import { setupDaemonWs } from "./src/lib/ws-server.js";
const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev });
const handle = app.getRequestHandler();
app.prepare().then(() => {
    const server = createServer((req, res) => {
        const parsedUrl = parse(req.url || "/", true);
        handle(req, res, parsedUrl);
    });
    // Set up WebSocket upgrade handlers
    setupDaemonWs(server);
    server.listen(port, () => {
        console.log(`[server] Ready on http://localhost:${port}`);
        console.log(`[server] WS daemon endpoint: ws://localhost:${port}/ws/daemon`);
        console.log(`[server] WS dashboard endpoint: ws://localhost:${port}/ws/dashboard`);
    });
});
//# sourceMappingURL=server.js.map