"use client";

import { useEffect, useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import type { NotificationChannel } from "@agent-monitor/shared";

export default function SettingsPage() {
  const [channels, setChannels] = useState<NotificationChannel[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newType, setNewType] = useState<"bark" | "telegram">("bark");
  const [configFields, setConfigFields] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/notification-channels")
      .then((r) => r.json())
      .then(setChannels)
      .catch(console.error);
  }, []);

  const addChannel = async () => {
    const resp = await fetch("/api/notification-channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: newType, config: configFields }),
    });
    const ch = await resp.json();
    setChannels([...channels, ch]);
    setShowAdd(false);
    setConfigFields({});
  };

  const deleteChannel = async (id: number) => {
    await fetch(`/api/notification-channels?id=${id}`, { method: "DELETE" });
    setChannels(channels.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Settings</h2>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notification Channels
          </h3>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[var(--primary)] text-white text-sm hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Add Channel
          </button>
        </div>

        {showAdd && (
          <div className="border border-[var(--border)] rounded-lg p-4 bg-[var(--card)] mb-4 space-y-3">
            <div>
              <label className="text-sm text-[var(--muted-foreground)]">
                Type
              </label>
              <select
                value={newType}
                onChange={(e) => {
                  setNewType(e.target.value as "bark" | "telegram");
                  setConfigFields({});
                }}
                className="block w-full mt-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              >
                <option value="bark">Bark</option>
                <option value="telegram">Telegram</option>
              </select>
            </div>

            {newType === "bark" && (
              <>
                <InputField
                  label="Server URL"
                  value={configFields.serverUrl || ""}
                  onChange={(v) =>
                    setConfigFields({ ...configFields, serverUrl: v })
                  }
                  placeholder="https://api.day.app"
                />
                <InputField
                  label="Device Key"
                  value={configFields.deviceKey || ""}
                  onChange={(v) =>
                    setConfigFields({ ...configFields, deviceKey: v })
                  }
                />
              </>
            )}

            {newType === "telegram" && (
              <>
                <InputField
                  label="Bot Token"
                  value={configFields.botToken || ""}
                  onChange={(v) =>
                    setConfigFields({ ...configFields, botToken: v })
                  }
                />
                <InputField
                  label="Chat ID"
                  value={configFields.chatId || ""}
                  onChange={(v) =>
                    setConfigFields({ ...configFields, chatId: v })
                  }
                />
              </>
            )}

            <div className="flex gap-2">
              <button
                onClick={addChannel}
                className="px-4 py-2 rounded-md bg-[var(--success)] text-white text-sm hover:opacity-90"
              >
                Save
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-md bg-[var(--muted)] text-[var(--foreground)] text-sm hover:opacity-90"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {channels.map((ch) => {
            let config: Record<string, string> = {};
            try {
              config = JSON.parse(ch.config);
            } catch {}

            return (
              <div
                key={ch.id}
                className="flex items-center justify-between border border-[var(--border)] rounded-lg p-4 bg-[var(--card)]"
              >
                <div>
                  <span className="font-medium capitalize">{ch.type}</span>
                  <span className="text-sm text-[var(--muted-foreground)] ml-2">
                    {ch.type === "bark" && config.serverUrl}
                    {ch.type === "telegram" && `Chat: ${config.chatId}`}
                  </span>
                </div>
                <button
                  onClick={() => deleteChannel(ch.id)}
                  className="p-2 text-[var(--destructive)] hover:bg-[var(--muted)] rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
          {channels.length === 0 && (
            <p className="text-sm text-[var(--muted-foreground)]">
              No notification channels configured.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-sm text-[var(--muted-foreground)]">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block w-full mt-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
      />
    </div>
  );
}
