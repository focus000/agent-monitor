import { z } from "zod";

// ── Hook Input Schemas ──

export const sessionStartSchema = z.object({
  session_id: z.string(),
  project_path: z.string(),
  model: z.string().optional(),
});

export const sessionEndSchema = z.object({
  session_id: z.string(),
});

export const permissionRequestSchema = z.object({
  session_id: z.string(),
  tool_name: z.string(),
  tool_input: z.record(z.unknown()),
});

export const postToolUseSchema = z.object({
  session_id: z.string(),
  tool_name: z.string(),
  tool_input: z.record(z.unknown()),
  tool_output: z.string().optional(),
});

export const notificationSchema = z.object({
  session_id: z.string(),
  message: z.string(),
});

// ── Daemon Config Schema ──

export const daemonConfigSchema = z.object({
  deviceId: z.string(),
  deviceName: z.string(),
  serverUrl: z.string().url(),
  authToken: z.string(),
  daemonPort: z.number().int().positive().default(3100),
});

export type DaemonConfig = z.infer<typeof daemonConfigSchema>;

// ── Notification Channel Config Schemas ──

export const barkConfigSchema = z.object({
  serverUrl: z.string().url(),
  deviceKey: z.string(),
});

export const telegramConfigSchema = z.object({
  botToken: z.string(),
  chatId: z.string(),
});

export const webPushConfigSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
});
