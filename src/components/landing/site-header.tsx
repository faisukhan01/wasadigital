"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

const NAV = [
  { href: "/#services", label: "Services" },
  { href: "/#why", label: "Why WASA Digital" },
  { href: "/#portals", label: "Portals" },
  { href: "/#about", label: "Field work" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [lang, setLang] = useState<"en" | "ur">("en");
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const h1 = document.getElementById("heroTitle");
    const p = document.getElementById("heroSub");
    const cta = document.getElementById("heroCta1");
    if (!h1 || !p) return;
    if (lang === "ur") {
      h1.textContent = "لاہور کا پانی، اب ڈیجیٹل طور پر منظم۔";
      p.textContent = "WASA ڈیجیٹل شکایات، بلنگ، ٹینکر فراہمی اور لاہور کے پانی کے پورے نیٹ ورک کو ایک ہی نظام میں لاتا ہے — ہر کنکشن، ہر شکایت اور ہر ٹیوب ویل کا ریکارڈ بروقت۔";
      if (cta) cta.textContent = "شکایت درج کریں";
      h1.dir = "rtl"; p.dir = "rtl";
    } else {
      h1.textContent = "Every pipe, every complaint, every bill — one system.";
      p.textContent = "WASA Digital runs the complaint cell, billing, tanker dispatch and the city's water network on one operating system — every connection, tube well and filtration plant of Lahore recorded, tracked and resolved on time.";
      if (cta) cta.textContent = "Register a Complaint";
      h1.dir = "ltr"; p.dir = "ltr";
    }
  }, [lang]);
  return (
    <header className={`l-header ${scrolled ? "scrolled" : ""}`}>
      <div className="container">
        <Link className="brand" href="/">
          <Emblem size={42} />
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
