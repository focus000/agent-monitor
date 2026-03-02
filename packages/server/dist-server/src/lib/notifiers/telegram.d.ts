interface TelegramConfig {
    botToken: string;
    chatId: string;
}
export declare function sendTelegramNotification(config: TelegramConfig, title: string, body: string): Promise<void>;
export {};
//# sourceMappingURL=telegram.d.ts.map