#!/usr/bin/env node

import { Command } from "commander";
import { hostname as getHostname, platform as getPlatform } from "node:os";
import { nanoid } from "nanoid";
import { DAEMON_PORT } from "@agent-monitor/shared";
import { loadConfig, saveConfig, configExists } from "./config.js";
import { startHttpServer } from "./server.js";
import { initWsClient, closeWsClient } from "./ws-client.js";
import { clearAllPending } from "./pending-requests.js";
import { installHooks, uninstallHooks } from "./installer.js";

const program = new Command();

program
  .name("agent-monitor-daemon")
  .description("Agent Monitor Daemon — bridges Claude Code hooks to the central server")
  .version("0.1.0");

program
  .command("init")
  .description("Initialize daemon configuration and install Claude Code hooks")
  .requiredOption("--server <url>", "Central server WebSocket URL (e.g., ws://server:3000/ws/daemon)")
  .requiredOption("--token <token>", "Authentication token from the server")
  .option("--name <name>", "Device name", getHostname())
  .action((opts) => {
    const config = {
      deviceId: nanoid(),
      deviceName: opts.name,
      serverUrl: opts.server,
      authToken: opts.token,
      daemonPort: DAEMON_PORT,
    };

    saveConfig(config);
    console.log(`[init] Configuration saved (deviceId: ${config.deviceId})`);

    installHooks();
    console.log("[init] Done! Start the daemon with: agent-monitor-daemon start");
  });

program
  .command("start")
  .description("Start the daemon")
  .option("-p, --port <port>", "HTTP server port", String(DAEMON_PORT))
  .action(async (opts) => {
    if (!configExists()) {
      console.error("[daemon] No configuration found. Run 'agent-monitor-daemon init' first.");
      process.exit(1);
    }

    const config = loadConfig();
    const port = parseInt(opts.port, 10) || config.daemonPort;

    // Start HTTP server for Claude Code hooks
    const httpServer = await startHttpServer(port, config.deviceId);

    // Connect to central server via WebSocket
    initWsClient({
      serverUrl: config.serverUrl,
      deviceId: config.deviceId,
      authToken: config.authToken,
      deviceName: config.deviceName,
      hostname: getHostname(),
      platform: getPlatform(),
    });

    console.log("[daemon] Running. Press Ctrl+C to stop.");

    // Graceful shutdown
    const shutdown = async () => {
      console.log("\n[daemon] Shutting down...");
      clearAllPending();
      closeWsClient();
      await httpServer.close();
      process.exit(0);
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  });

program
  .command("install-hooks")
  .description("Install Claude Code hooks (without init)")
  .action(() => {
    installHooks();
  });

program
  .command("uninstall-hooks")
  .description("Remove Claude Code hooks")
  .action(() => {
    uninstallHooks();
  });

program.parse();
