"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/overlay";
import { Emblem } from "@/components/brand/emblem";
import { signOutAction } from "@/app/(portal)/actions";
import { LangProvider, useLang, type Lang } from "@/lib/i18n";

export type NavItem = { label?: string; labelKey?: string; href?: string; icon?: string; title?: string; titleKey?: string; count?: number };

function ShellInner({
  role, name, sub, nav, notifications, children,
}: {
  role: string; name: string; sub: string; nav: NavItem[];
  notifications: { id: string; t: string; when: string; unread: boolean }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reads, setReads] = useState(notifications);
  const menuRef = useRef<HTMLDivElement>(null);
  const { lang, setLang, t } = useLang();
  const unread = reads.filter((n) => n.unread).length;
  const initials = name.split(" ").map((s) => s[0]).slice(0, 2).join("");

  // Only the most specific matching item is active (fixes double-highlight).
  const base = `/${role}`;
  const best = nav
    .map((n) => n.href)
    .filter((h): h is string => !!h)
    .filter((h) => pathname === h || pathname.startsWith(h + "/"))
    .sort((a, b) => b.length - a.length)[0];

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className={`shell ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="side-head">
          <Emblem size={44} />
          <span className="wordmark">WASA Digital<small>{t(`role.${role}`)}</small></span>
        </div>
        <nav aria-label={t(`role.${role}`)}>
          {nav.map((n, i) =>
            n.label ? (
              <div className="nav-sec-label" key={`s${i}`}>{n.labelKey ? t(n.labelKey) : n.label}</div>
            ) : (
              <Link className={`nav-item ${n.href === best ? "active" : ""}`} href={n.href!} key={n.href}>
                <Icon name={n.icon!} />
                <span className={`nav-label ${lang === "ur" ? "ur-text" : ""}`}>{n.titleKey ? t(n.titleKey) : n.title}</span>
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
        </div>
      </aside>
      <div>
        <div className="topbar">
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar"><Icon name="panel-left" /></button>
          <div className="global-search">
            <Icon name="search" />
            <input
              type="search"
              placeholder={t("search.ph")}
              aria-label="Global search"
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                const q = (e.target as HTMLInputElement).value.trim();
                if (!q) return;
                const sbase = role === "admin" ? "/admin/complaints" : role === "citizen" ? "/citizen/complaints" : "/crew";
                window.location.href = `${sbase}?q=${encodeURIComponent(q)}`;
              }}
            />
          </div>
          <div className="topbar-right">
            <button className="icon-btn" onClick={() => setNotifOpen(true)} aria-label="Notifications">
              <Icon name="bell" />{unread ? <span className="ping" /> : null}
            </button>
            <div className={`user-menu ${menuOpen ? "open" : ""}`} ref={menuRef}>
              <button className="user-chip" onClick={() => setMenuOpen(!menuOpen)} aria-haspopup="menu" aria-expanded={menuOpen} type="button">
                <span className="avatar sm">{initials}</span>
                <span><span className="nm" style={{ display: "block" }}>{name}</span><span className="rl" style={{ display: "block" }}>{sub}</span></span>
                <Icon name="chevron-down" className="u-caret" />
              </button>
              <div className="umenu" role="menu">
                <div className="u-head">
                  <div className="nm">{name}</div>
                  <div className="rl">{sub}</div>
                </div>
                <div className="u-lang" role="group" aria-label="Language">
                  <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en" as Lang)} type="button"><Icon name="languages" /> English</button>
                  <button className={lang === "ur" ? "active" : ""} onClick={() => setLang("ur" as Lang)} type="button"><span className="ur-text">اردو</span></button>
                </div>
                <form action={signOutAction}>
                  <button className="u-item danger" type="submit" role="menuitem">
                    <Icon name="log-out" /> {t("menu.signout")}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="page">{children}</div>
      </div>

      <Modal open={notifOpen} onClose={() => setNotifOpen(false)} title={t("menu.notifications")} sub={`${t(`role.${role}`)} — latest activity`}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setNotifOpen(false)}>{t("menu.close")}</button>
            <button className="btn btn-blue" onClick={() => { setReads(reads.map((n) => ({ ...n, unread: false }))); setNotifOpen(false); }}>{t("menu.markAll")}</button>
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
          <div className="empty"><div className="eico"><Icon name="bell-off" /></div><h3>{t("menu.notifications")}</h3><p>Nothing new for this account right now.</p></div>
        )}
      </Modal>
    </div>
  );
}

export function PortalShell(props: React.ComponentProps<typeof ShellInner>) {
  return (
    <LangProvider>
      <ShellInner {...props} />
    </LangProvider>
  );
}
