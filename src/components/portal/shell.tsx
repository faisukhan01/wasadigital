"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/overlay";
import { Emblem } from "@/components/brand/emblem";
import { signOutAction } from "@/app/(portal)/actions";

export type NavItem = { label?: string; href?: string; icon?: string; title?: string; count?: number };

const ROLE_META: Record<string, string> = {
  admin: "Officer Command Portal",
  citizen: "Citizen Portal",
  crew: "Field Crew Portal",
};

export function PortalShell({
  role, name, sub, nav, notifications, children,
}: {
  role: string; name: string; sub: string; nav: NavItem[];
  notifications: { id: string; t: string; when: string; unread: boolean }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [reads, setReads] = useState(notifications);
  const unread = reads.filter((n) => n.unread).length;
  const initials = name.split(" ").map((s) => s[0]).slice(0, 2).join("");

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/") || (href !== "/" + role && pathname.startsWith(href));

  return (
    <div className={`shell ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="side-head">
          <Emblem size={40} />
          <span className="wordmark">WASA Digital<small>{ROLE_META[role]}</small></span>
        </div>
        <nav aria-label={ROLE_META[role]}>
          {nav.map((n, i) =>
            n.label ? (
              <div className="nav-sec-label" key={`s${i}`}>{n.label}</div>
            ) : (
              <Link className={`nav-item ${isActive(n.href!) ? "active" : ""}`} href={n.href!} key={n.href}>
                <Icon name={n.icon!} />
                <span className="nav-label">{n.title}</span>
                {n.count ? <span className="count num">{n.count}</span> : null}
              </Link>
            ),
          )}
        </nav>
        <div className="side-foot">
          <div className="who">
            <span className="avatar">{initials}</span>
            <div><div className="nm">{name}</div><div className="rl">{sub}</div></div>
          </div>
          <form action={signOutAction}>
            <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 10 }} type="submit">
              <Icon name="log-out" /> <span className="nav-label">Sign out</span>
            </button>
          </form>
        </div>
      </aside>
      <div>
        <div className="topbar">
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar"><Icon name="panel-left" /></button>
          <div className="global-search">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search complaint no, consumer no, address…"
              aria-label="Global search"
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                const q = (e.target as HTMLInputElement).value.trim();
                if (!q) return;
                const base = role === "admin" ? "/admin/complaints" : role === "citizen" ? "/citizen/complaints" : "/crew";
                window.location.href = `${base}?q=${encodeURIComponent(q)}`;
              }}
            />
          </div>
          <div className="topbar-right">
            <button className="icon-btn" onClick={() => setNotifOpen(true)} aria-label="Notifications">
              <Icon name="bell" />{unread ? <span className="ping" /> : null}
            </button>
            <div className="user-chip">
              <span className="avatar sm">{initials}</span>
              <div><div className="nm">{name}</div><div className="rl">{sub}</div></div>
            </div>
          </div>
        </div>
        <div className="page">{children}</div>
      </div>

      <Modal open={notifOpen} onClose={() => setNotifOpen(false)} title="Notifications" sub={`${ROLE_META[role]} — latest activity`}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setNotifOpen(false)}>Close</button>
            <button className="btn btn-blue" onClick={() => { setReads(reads.map((n) => ({ ...n, unread: false }))); setNotifOpen(false); }}>Mark all read</button>
          </>
        }
      >
        {reads.length ? reads.map((n) => (
          <div className="notice-item" key={n.id}>
            <span className="nico" style={{ background: n.unread ? "var(--blue-bg)" : "var(--gray-bg)", color: n.unread ? "var(--blue)" : "var(--muted)" }}>
              <Icon name={n.unread ? "bell-ring" : "check"} />
            </span>
            <div style={{ flex: 1 }}><h4>{n.t}</h4><p>{n.when}</p></div>
          </div>
        )) : (
          <div className="empty"><div className="eico"><Icon name="bell-off" /></div><h3>No notifications</h3><p>Nothing new for this account right now.</p></div>
        )}
      </Modal>
    </div>
  );
}
