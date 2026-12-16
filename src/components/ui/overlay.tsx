"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

/** Right-side detail drawer — used for complaint/asset/test inspection across portals. */
export function Drawer({
  open, onClose, title, sub, children, footer,
}: {
  open: boolean; onClose: () => void; title: React.ReactNode; sub?: React.ReactNode;
  children: React.ReactNode; footer?: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (open) requestAnimationFrame(() => setMounted(true));
    else setMounted(false);
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className={`drawer-mask ${mounted ? "show" : ""}`} onClick={onClose} />
      <aside className={`drawer ${mounted ? "show" : ""}`}>
        <div className="drawer-head">
          <div>
            <h2>{title}</h2>
            {sub ? <div className="sub">{sub}</div> : null}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="drawer-body">{children}</div>
        {footer ? <div className="drawer-foot">{footer}</div> : null}
      </aside>
    </>
  );
}

/** Centered dialog — payment gateway, notifications, quick composers. */
export function Modal({
  open, onClose, title, sub, children, footer, width,
}: {
  open: boolean; onClose: () => void; title: React.ReactNode; sub?: React.ReactNode;
  children: React.ReactNode; footer?: React.ReactNode; width?: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (open) requestAnimationFrame(() => setMounted(true));
    else setMounted(false);
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className={`modal-mask ${mounted ? "show" : ""}`} onClick={onClose} />
      <div className={`modal ${mounted ? "show" : ""}`} role="dialog" aria-modal="true" style={width ? { width } : undefined}>
        <div className="modal-head">
          <h2>{title}</h2>
          {sub ? <div className="sub">{sub}</div> : null}
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </>
  );
}

/** Controlled drawer anchor — parent passes content builders, state lives here. */
export function useOverlay() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  return { open, setOpen, ref };
}
