import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const devices = sqliteTable("devices", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  hostname: text("hostname").notNull(),
  platform: text("platform").notNull(),
  status: text("status", { enum: ["online", "offline"] })
    .notNull()
    .default("offline"),
  lastHeartbeat: text("last_heartbeat").notNull(),
  authTokenHash: text("auth_token_hash").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  deviceId: text("device_id")
    .notNull()
    .references(() => devices.id),
  projectPath: text("project_path").notNull(),
  model: text("model"),
  status: text("status", { enum: ["active", "ended"] })
    .notNull()
    .default("active"),
  startedAt: text("started_at").notNull(),
  endedAt: text("ended_at"),
});

export const toolUsages = sqliteTable("tool_usages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.id),
  toolName: text("tool_name").notNull(),
  toolInput: text("tool_input").notNull(), // JSON
  output: text("output"),
  status: text("status", { enum: ["success", "error"] })
    .notNull()
    .default("success"),
  createdAt: text("created_at").notNull(),
});

export const permissionRequests = sqliteTable("permission_requests", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.id),
  deviceId: text("device_id")
    .notNull()
    .references(() => devices.id),
  toolName: text("tool_name").notNull(),
  toolInput: text("tool_input").notNull(), // JSON
  status: text("status", {
    enum: ["pending", "approved", "denied", "timeout"],
  })
    .notNull()
    .default("pending"),
  createdAt: text("created_at").notNull(),
  timeoutAt: text("timeout_at").notNull(),
  resolvedAt: text("resolved_at"),
});

export const notificationChannels = sqliteTable("notification_channels", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type", { enum: ["bark", "telegram", "web_push"] }).notNull(),
  config: text("config").notNull(), // JSON
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
});
