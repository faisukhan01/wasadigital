"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

const NAV = [
  { href: "/#platform", label: "Platform" },
  { href: "/#portals", label: "Portals" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [lang, setLang] = useState<"en" | "ur">("en");
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const g = document.getElementById("heroGrad");
    if (!g) return;
    if (lang === "ur") {
      g.textContent = "ایک ہی اسکرین پر";
      g.setAttribute("lang", "ur");
    } else {
      g.textContent = "on one screen.";
      g.removeAttribute("lang");
    }
  }, [lang]);
  return (
    <header className={`l-header ${solid ? "solid" : ""}`}>
      <div className="container">
        <Link className="brand" href="/">
          <Emblem size={44} />
          <span className="wordmark">WASA Digital<small>Water &amp; Sanitation Agency · Lahore</small></span>
        </Link>
        <nav className="l-nav" aria-label="Sections">
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <div className="lang-toggle" role="group" aria-label="Language">
          <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")} type="button">EN</button>
          <button className={lang === "ur" ? "active" : ""} onClick={() => setLang("ur")} type="button">اردو</button>
        </div>
        <div className="header-actions">
          <span className="helpline-chip"><Icon name="phone-call" /> Helpline <b className="num">13551</b></span>
          <Link className="btn btn-ghost btn-sm" href="/register">Create account</Link>
          <Link className="btn btn-primary btn-sm" href="/signin"><Icon name="log-in" /> Sign in</Link>
          <button className="mobile-menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu" type="button"><Icon name="menu" /></button>
        </div>
      </div>
      <div className={`mobile-menu ${menu ? "open" : ""}`}>
        {NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setMenu(false)}>{n.label}</a>)}
        <Link href="/signin" onClick={() => setMenu(false)}><b>Sign in</b></Link>
        <Link href="/register" onClick={() => setMenu(false)}><b>Create citizen account</b></Link>
      </div>
    </header>
  );
}
