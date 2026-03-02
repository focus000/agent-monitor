interface TelegramConfig {
  botToken: string;
  chatId: string;
}

export async function sendTelegramNotification(
  config: TelegramConfig,
  title: string,
  body: string,
): Promise<void> {
  const text = `*${escapeMarkdown(title)}*\n${escapeMarkdown(body)}`;
  const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: config.chatId,
      text,
      parse_mode: "MarkdownV2",
    }),
  });
  if (!resp.ok) {
    throw new Error(`Telegram notification failed: ${resp.status}`);
  }
}

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+=|{}.!\\-]/g, "\\$&");
}
