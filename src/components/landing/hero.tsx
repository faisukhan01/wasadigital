"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function CountUp({ target }: { target: number }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1100;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [target]);
  return <span ref={ref}>{v.toLocaleString()}</span>;
}

/** Cinematic water-video hero — headline left, CTAs under it. */
export function VideoHero() {
  return (
    <section className="vhero" id="top">
      <video className="vh-video" autoPlay muted loop playsInline preload="metadata" poster="/media/hero_water_poster.jpg" aria-hidden="true">
        <source src="/media/hero_water.mp4" type="video/mp4" />
      </video>
      <div className="vh-overlay" />
      <div className="container">
        <div className="vh-content">
          <span className="vh-kicker"><span className="p-dot" /> Government of Punjab · WASA Lahore</span>
          <h1>Smart Water.<br /><span className="grad-text">Smarter Cities.</span></h1>
          <p className="vh-sub">
            WASA Digital is the operating system for Lahore&apos;s water — the complaint cell,
            billing, tanker dispatch, water quality and the underground network of all eleven
            towns, live and tracked on one platform.
          </p>
          <div className="vh-ctas">
            <Link className="btn btn-primary btn-lg" href="/register"><Icon name="flag" /> Register a Complaint</Link>
            <Link className="btn btn-outline-dark btn-lg" href="/signin"><Icon name="log-in" /> Sign in to Portal</Link>
          </div>
          <div className="vh-trust">
            <span><Icon name="phone-call" /> Helpline 13551</span>
            <span><Icon name="radio" /> 24/7 complaint cell</span>
            <span><Icon name="map-pin" /> 11 towns covered</span>
          </div>
        </div>
      </div>
      <span className="vh-scrolldown" aria-hidden="true"><Icon name="chevrons-down" /></span>
    </section>
  );
}

/** Scroll-reveal wrapper — sections ease in once, then stop observing. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) {
        el.classList.add("in");
        io.disconnect();
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}
