export async function sendBarkNotification(config, title, body) {
    const url = `${config.serverUrl.replace(/\/$/, "")}/${encodeURIComponent(config.deviceKey)}/${encodeURIComponent(title)}/${encodeURIComponent(body)}`;
    const resp = await fetch(url, { method: "GET" });
    if (!resp.ok) {
        throw new Error(`Bark notification failed: ${resp.status}`);
    }
}
//# sourceMappingURL=bark.js.map