"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";
import { useLang } from "@/lib/i18n";

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const { lang, setLang, t } = useLang();
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const nav = [
    { href: "/#services", k: "ln.nav.services" },
    { href: "/#field", k: "ln.nav.field" },
    { href: "/#live", k: "ln.nav.live" },
  ];
  const toggle = () => setLang(lang === "en" ? "ur" : "en");
  return (
    <header className={`l-header ${solid ? "solid" : ""}`}>
      <div className="container">
        <Link className="brand" href="/" aria-label="WASA Digital home">
          <Emblem size={54} />
          <span className="wordmark">WASA Digital</span>
        </Link>
        <nav className="l-nav" aria-label="Sections">
          {nav.map((n) => <a key={n.href} href={n.href} className={lang === "ur" ? "ur-text" : ""}>{t(n.k)}</a>)}
        </nav>
        <div className="header-actions">
          <button className="btn btn-ghost btn-sm lang-toggle" onClick={toggle} type="button" aria-label="Switch language">
            <Icon name="languages" />
            <span className={lang === "en" ? "ur-text" : ""}>{t("ln.lang.toggle")}</span>
          </button>
          <Link className="btn btn-primary btn-sm" href="/register">{t("ln.nav.create")}</Link>
          <Link className="btn btn-outline-brand btn-sm" href="/signin">{t("ln.nav.signin")}</Link>
          <button className="mobile-menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu" type="button"><Icon name="menu" /></button>
        </div>
      </div>
      <div className={`mobile-menu ${menu ? "open" : ""}`}>
        {nav.map((n) => <a key={n.href} href={n.href} className={lang === "ur" ? "ur-text" : ""} onClick={() => setMenu(false)}>{t(n.k)}</a>)}
        <Link href="/signin" onClick={() => setMenu(false)}><b>{t("ln.nav.signin")}</b></Link>
        <Link href="/register" onClick={() => setMenu(false)}><b>{t("ln.nav.create")}</b></Link>
        <button className={`btn btn-ghost btn-sm ${lang === "ur" ? "ur-text" : ""}`} onClick={toggle} type="button">{t("ln.lang.toggle")}</button>
      </div>
    </header>
  );
}
