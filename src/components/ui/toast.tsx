"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { Icon } from "./icon";

type Toast = { kind: "success" | "error" | "info"; title: string; body?: string };
const ToastCtx = createContext<(kind: Toast["kind"], title: string, body?: string) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

const ICONS: Record<Toast["kind"], string> = { success: "check-circle-2", error: "alert-triangle", info: "info" };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<(Toast & { key: number })[]>([]);
  const push = useCallback((kind: Toast["kind"], title: string, body?: string) => {
    const key = Date.now() + Math.random();
    setToasts((prev) => [...prev, { kind, title, body, key }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.key !== key)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-zone">
        {toasts.map((t) => (
          <div key={t.key} className={`toast ${t.kind}`}>
            <Icon name={ICONS[t.kind]} className="tico" />
            <div>
              <b>{t.title}</b>
              {t.body ? <span>{t.body}</span> : null}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
