"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { T } from "@/lib/i18n";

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

/** Cinematic field-operations hero — WASA crew at work under a navy
 *  overlay, headline left, CTAs under it. */
export function VideoHero() {
  return (
    <section className="vhero" id="top">
      <video className="vh-video" autoPlay muted loop playsInline preload="metadata" poster="/media/hero_field_poster.jpg" aria-hidden="true">
        <source src="/media/hero_field.mp4" type="video/mp4" />
      </video>
      <div className="vh-overlay" />
      <div className="container">
        <div className="vh-content">
          <span className="vh-kicker"><span className="p-dot" /> <T k="ln.kicker" /></span>
          <h1><T k="ln.h1a" /><br /><span className="grad-text"><T k="ln.h1b" /></span></h1>
          <p className="vh-sub"><T k="ln.sub" /></p>
          <div className="vh-ctas">
            <Link className="btn btn-primary btn-lg" href="/register"><Icon name="flag" /> <T k="ln.cta1" /></Link>
            <Link className="btn btn-outline-dark btn-lg" href="/signin"><Icon name="log-in" /> <T k="ln.cta2" /></Link>
          </div>
          <div className="vh-trust">
            <span><Icon name="phone-call" /> <T k="ln.t1" /></span>
            <span><Icon name="radio" /> <T k="ln.t2" /></span>
            <span><Icon name="map-pin" /> <T k="ln.t3" /></span>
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
