import { db } from "./db";
import { notificationChannels } from "@agent-monitor/shared";
import { eq } from "drizzle-orm";
import { sendBarkNotification } from "./notifiers/bark";
import { sendTelegramNotification } from "./notifiers/telegram";
export async function notifyPermissionRequest(request, deviceName) {
    const channels = db
        .select()
        .from(notificationChannels)
        .where(eq(notificationChannels.enabled, true))
        .all();
    const title = `Permission Request`;
    const body = `[${deviceName}] ${request.toolName}\n${truncate(request.toolInput, 200)}`;
    for (const channel of channels) {
        try {
            const config = JSON.parse(channel.config);
            switch (channel.type) {
                case "bark":
                    await sendBarkNotification(config, title, body);
                    break;
                case "telegram":
                    await sendTelegramNotification(config, title, body);
                    break;
                case "web_push":
                    // Web Push implementation deferred
                    break;
            }
        }
        catch (err) {
            console.error(`[notify] Failed to send via ${channel.type}:`, err instanceof Error ? err.message : err);
        }
    }
}
function truncate(str, maxLen) {
    return str.length > maxLen ? str.slice(0, maxLen) + "..." : str;
}
//# sourceMappingURL=notification-service.js.map