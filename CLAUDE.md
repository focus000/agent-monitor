# CLAUDE.md

## Project Overview

Agent Monitor is a monorepo with 3 packages for monitoring Claude Code CLI instances across devices. It uses pnpm workspaces and Turborepo.

## Build & Run

```bash
pnpm install          # Install all dependencies
pnpm build            # Build all packages (shared → daemon + server)

# Dev: start the central server
cd packages/server && npx tsx server.ts

# Dev: start the daemon
cd packages/daemon && npx tsx src/index.ts start
```

## Package Structure

- `packages/shared` — TypeScript types, Drizzle ORM schema, WS protocol, Zod validation, constants. Builds with `tsc` to `dist/`.
- `packages/daemon` — Fastify HTTP server + WS client + CLI (Commander). Builds with `tsc` to `dist/`. Entry: `src/index.ts`.
- `packages/server` — Custom Node.js server (`server.ts`) + Next.js 15 App Router. Has two build outputs: `.next/` (Next.js) and `dist-server/` (custom server).

## Key Conventions

- **Shared package imports** use `.js` extensions (ESM output from tsc).
- **Server `src/lib/` imports** use extensionless paths (Next.js bundler module resolution).
- **Server `server.ts`** uses `.js` extensions (run by tsx, not bundled by Next.js).
- `better-sqlite3` and `ws` are in `serverExternalPackages` in `next.config.ts` to avoid bundling native modules.
- DB initialization is lazy (proxy pattern in `src/lib/db.ts`) to avoid SQLite locking during Next.js build.

## Database

SQLite via better-sqlite3 + Drizzle ORM. Schema in `packages/shared/src/schema.ts`. Tables are created via raw SQL in `packages/server/src/lib/db.ts` (no migrations needed — CREATE IF NOT EXISTS).

5 tables: `devices`, `sessions`, `tool_usages`, `permission_requests`, `notification_channels`.

## WebSocket Protocol

Defined in `packages/shared/src/protocol.ts`. Two WS paths on the server:

- `/ws/daemon` — daemon connections (register, heartbeat, events)
- `/ws/dashboard` — browser connections (initial state push, real-time updates, permission decisions)

## Testing

- Daemon: `curl -X POST http://localhost:3100/hooks/session-start -H 'Content-Type: application/json' -d '{"session_id":"test","project_path":"/tmp"}'`
- Server API: `curl http://localhost:3000/api/devices`
- Dashboard: open `http://localhost:3000` in browser

## Important Paths

- `packages/shared/src/types.ts` — All TypeScript interfaces
- `packages/shared/src/protocol.ts` — WS message types
- `packages/shared/src/schema.ts` — Drizzle DB schema
- `packages/daemon/src/hooks/permission-request.ts` — Core blocking approval handler
- `packages/server/server.ts` — Custom Node.js server entry point
- `packages/server/src/lib/ws-server.ts` — WS hub (daemon + dashboard connections)
- `packages/server/src/lib/permission-manager.ts` — Permission CRUD + timeout logic
- `packages/server/src/app/page.tsx` — Dashboard overview page
