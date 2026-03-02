"use client";

import { useWebSocket } from "@/hooks/use-websocket";
import { useMonitorStore } from "@/stores/monitor-store";
import { createContext, useContext } from "react";

interface WsContextValue {
  sendDecision: (requestId: string, decision: "approve" | "deny") => void;
}

const WsContext = createContext<WsContextValue>({
  sendDecision: () => {},
});

export function useWs() {
  return useContext(WsContext);
}

export function WsProvider({ children }: { children: React.ReactNode }) {
  const { sendDecision } = useWebSocket();
  const connected = useMonitorStore((s) => s.connected);

  return (
    <WsContext.Provider value={{ sendDecision }}>
      {!connected && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--warning)] text-black text-center text-sm py-1">
          Connecting to server...
        </div>
      )}
      {children}
    </WsContext.Provider>
  );
}
