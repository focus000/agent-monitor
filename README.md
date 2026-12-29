# Agent Monitor

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)

A lightweight personal monitoring system for Claude Code CLI instances running across multiple devices. Centrally monitor agent sessions, approve permission requests remotely, and receive push notifications — all from a single web dashboard.

## Architecture

```
┌─────────────┐       ┌──────────────┐       ┌──────────────────────┐
│ Claude Code  │ HTTP  │ Agent Daemon │  WS   │   Central Server     │
│ (per device) │──────>│ localhost:   │──────>│   :3000              │
│              │       │ 3100         │       │                      │
│ hooks config │       │ - Hook recv  │       │  - Next.js App       │
│ POST→daemon  │       │ - WS client  │       │  - WebSocket Hub     │
└─────────────┘       └──────────────┘       │  - SQLite DB         │
                                              │  - Push Notifications│
                                              └──────────┬───────────┘
                                                         │ WS
                                              ┌──────────▼───────────┐
                                              │   Web Dashboard      │
                                              │   (browser)          │
                                              └──────────────────────┘
```

**Three components:**

1. **Daemon** (each device) — Receives Claude Code HTTP hooks, forwards to server via outbound WebSocket
2. **Server** (central) — Next.js full-stack app, aggregates data, relays approvals, sends notifications
3. **Dashboard** (browser) — Real-time monitoring UI with permission approval

## Quick Start

### Prerequisites

- Node.js >= 20
- pnpm (`npm install -g pnpm`)

### 1. Install dependencies

```bash
pnpm install
pnpm build
```

### 2. Start the central server

```bash
cd packages/server
npx tsx server.ts
```

The server starts on `http://localhost:3000` with WebSocket endpoints at `/ws/daemon` and `/ws/dashboard`.

### 3. Set up a device

On the target device, initialize the daemon:

```bash
cd packages/daemon
npx tsx src/index.ts init \
  --server ws://YOUR_SERVER:3000/ws/daemon \
  --token YOUR_TOKEN \
  --name "My MacBook"
```

This creates `~/.agent-monitor/config.json` and installs Claude Code hooks into `~/.claude/settings.json`.

### 4. Start the daemon

```bash
npx tsx src/index.ts start
```

The daemon listens on `127.0.0.1:3100` for Claude Code hook POSTs and connects to the server via WebSocket.

### 5. Open the dashboard

Navigate to `http://YOUR_SERVER:3000` in a browser. You'll see connected devices, active sessions, and pending permission approvals in real time.

## How It Works

### Permission Approval Flow

1. Claude Code triggers a `PermissionRequest` hook → HTTP POST to `localhost:3100`
2. Daemon forwards via WebSocket to the central server
3. Server stores the request, sends push notifications, and broadcasts to the dashboard
4. User approves or denies in the dashboard
5. Response flows back: Dashboard → Server → WS → Daemon → HTTP response → Claude Code

**Timeout handling:** Permission requests have a 120s timeout. The daemon reserves a 3s safety margin — if no response arrives within 117s, it returns an empty `{}` so Claude Code falls back to its local permission dialog.

**Server unreachable:** The daemon returns `{}` immediately, and Claude Code shows its normal local dialog. Non-blocking events are buffered and replayed on reconnect.

## Project Structure

```
agent-monitor/
├── packages/
│   ├── shared/          # Shared types, DB schema, WS protocol, Zod validation
│   ├── daemon/          # Agent daemon (Fastify HTTP + WS client + CLI)
│   └── server/          # Central server (Next.js + custom WS server + SQLite)
├── package.json         # Workspace root
├── pnpm-workspace.yaml
└── turbo.json
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| Daemon | Fastify, ws, Commander |
| Server | Next.js 15 (App Router), custom Node.js server |
| Database | SQLite (better-sqlite3) + Drizzle ORM |
| Validation | Zod |
| UI | Tailwind CSS, Lucide icons, Zustand |
| Notifications | Bark, Telegram Bot API |

## Daemon CLI

```bash
agent-monitor-daemon init --server <ws-url> --token <token> [--name <name>]
agent-monitor-daemon start [-p <port>]
agent-monitor-daemon install-hooks
agent-monitor-daemon uninstall-hooks
```

## Configuration

### Daemon config (`~/.agent-monitor/config.json`)

Created by `init`. Contains device ID, server URL, auth token. File permissions set to `0600`.

### Claude Code hooks (`~/.claude/settings.json`)

Installed by `init` or `install-hooks`. Configures HTTP hooks for SessionStart, SessionEnd, PermissionRequest, PostToolUse, and Notification.

### Notification channels

Configure via the Settings page in the dashboard, or via the REST API:

```bash
# Add Bark notification
curl -X POST http://localhost:3000/api/notification-channels \
  -H 'Content-Type: application/json' \
  -d '{"type":"bark","config":{"serverUrl":"https://api.day.app","deviceKey":"YOUR_KEY"}}'

# Add Telegram notification
curl -X POST http://localhost:3000/api/notification-channels \
  -H 'Content-Type: application/json' \
  -d '{"type":"telegram","config":{"botToken":"BOT_TOKEN","chatId":"CHAT_ID"}}'
```

## License

MITNC-1.0 (`LICENSE`)
