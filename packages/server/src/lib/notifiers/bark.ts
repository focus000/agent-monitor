interface BarkConfig {
  serverUrl: string;
  deviceKey: string;
}

export async function sendBarkNotification(
  config: BarkConfig,
  title: string,
  body: string,
): Promise<void> {
  const url = `${config.serverUrl.replace(/\/$/, "")}/${encodeURIComponent(config.deviceKey)}/${encodeURIComponent(title)}/${encodeURIComponent(body)}`;
  const resp = await fetch(url, { method: "GET" });
  if (!resp.ok) {
    throw new Error(`Bark notification failed: ${resp.status}`);
  }
}
