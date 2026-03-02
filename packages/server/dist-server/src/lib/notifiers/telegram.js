export async function sendTelegramNotification(config, title, body) {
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
function escapeMarkdown(text) {
    return text.replace(/[_*[\]()~`>#+=|{}.!\\-]/g, "\\$&");
}
//# sourceMappingURL=telegram.js.map