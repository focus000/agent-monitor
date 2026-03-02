interface BarkConfig {
    serverUrl: string;
    deviceKey: string;
}
export declare function sendBarkNotification(config: BarkConfig, title: string, body: string): Promise<void>;
export {};
//# sourceMappingURL=bark.d.ts.map