"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

const NAV = [
  { href: "/#services", label: "Services" },
  { href: "/#portals", label: "Portals" },
  { href: "/#live", label: "Live" },
];

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`l-header ${solid ? "solid" : ""}`}>
      <div className="container">
        <Link className="brand" href="/" aria-label="WASA Digital home">
          <Emblem size={54} />
          <span className="wordmark">WASA Digital</span>
        </Link>
        <nav className="l-nav" aria-label="Sections">
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <div className="header-actions">
          <Link className="btn btn-primary btn-sm" href="/register">Create account</Link>
          <Link className="btn btn-ghost btn-sm" href="/signin">Sign in</Link>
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
