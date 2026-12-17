"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";

function CountUp({ target }: { target: number }) {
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

export function Hero({ stats }: { stats: [number, number, number, number] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onErr = () => setFallback(true);
    v.addEventListener("error", onErr);
    v.play().catch(() => {}); // autoplay-policy: muted+playsinline covers most browsers
    return () => v.removeEventListener("error", onErr);
  }, []);
  return (
    <section className="hero grain" id="top">
      <div className="hero-video">
        {fallback ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="poster" src="/media/hero_poster.jpg" alt="Aerial view of a river running through the city — the water WASA manages" />
        ) : (
          <video ref={videoRef} autoPlay muted loop playsInline preload="metadata" poster="/media/hero_poster.jpg">
            <source src="/media/hero.mp4" type="video/mp4" />
          </video>
        )}
      </div>
      <div className="container hero-inner">
        <div className="hero-kicker">Water &amp; Sanitation Agency — Government of Punjab</div>
        <h1 id="heroTitle">The river, the city, and <em>every pipe between.</em></h1>
        <div className="hero-sub-row">
          <p className="hero-sub">
            WASA Digital puts the complaint cell, billing, tanker dispatch and the entire water
            network of Lahore on one operating system — every connection, tube well and filtration
            plant recorded, tracked and resolved on time.
          </p>
          <div className="hero-urdu" id="heroUrdu" lang="ur" dir="rtl">لاہور کا پانی — اب ایک مربوط نظام</div>
        </div>
        <div className="hero-ctas">
          <Link className="btn btn-mint btn-lg" href="/signin"><Icon name="flag" /> Register a Complaint</Link>
          <Link className="btn btn-on-dark btn-lg" href="/signin"><Icon name="receipt" /> Pay Your Bill</Link>
          <a className="btn btn-outline-dark btn-lg" href="#portals">Explore the Portals <Icon name="arrow-down" /></a>
        </div>
        <div className="hero-meta">
          <span><Icon name="shield-check" /> GOVT OF PUNJAB INITIATIVE</span>
          <span><Icon name="radio" /> 24/7 COMPLAINT CELL</span>
          <span><Icon name="phone-call" /> HELPLINE 13551</span>
        </div>
      </div>
      <div className="stat-strip">
        <div className="container">
          {[
            [stats[0], "Tube wells online"],
            [stats[1], "Complaints resolved today"],
            [stats[2], "Water tests passed"],
            [stats[3], "Tanker trips today"],
          ].map(([v, k], i) => (
            <div className="stat-cell" key={i}>
              <div className="v num"><CountUp target={v as number} /></div>
              <div className="k">{k as string}</div>
            </div>
          ))}
        </div>
      </div>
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

export function Ticker({ items }: { items: { kind: string; label: string; when: string; tone: "good" | "warn" | "info" }[] }) {
  const colors = { good: "#7FD6C2", warn: "#D98E32", info: "#8FC7BE" } as const;
  const row = (
    <>
      {items.map((it, i) => (
        <span className="ticker-item" key={i}>
          <span className="t-dot" style={{ background: colors[it.tone] }} />
          <b>{it.label}</b>
          <span>{it.kind}</span>
          <span className="t-time">{it.when}</span>
        </span>
      ))}
    </>
  );
  return (
    <div className="ticker" aria-label="Live operations feed">
      <span className="ticker-label"><span className="live-dot" /> Live · Control Room</span>
      <div className="ticker-track">
        {row}
        {row}
      </div>
    </div>
  );
}

const FAQS = [
  ["How is my bill calculated?", "Bills are generated monthly per town from your meter reading and priced by plot size under the agency tariff — roughly Rs 150 for a 3-marla connection up to Rs 1,400 for 2 kanal, plus any arrears carried forward. The full tariff breakdown appears on every bill in the portal, and the billed units stay visible beside the reading your meter reader recorded."],
  ["How do I apply for a new connection?", "Submit the online form with your CNIC and plot documents. The zonal SDO verifies the site, the tap and meter are installed, and your consumer number is issued in the portal — the same record the billing run and complaint cell will use afterwards."],
  ["How quickly are complaints resolved?", "Every category carries a service-level target: no-water and contamination complaints are the most urgent, sewerage overflow follows, meter issues last. The SLA countdown is visible on your complaint; if it breaches, the control room escalates it to the SDO automatically. You see the crew's assignment notes and the resolution photo before the complaint is closed."],
  ["When will a booked tanker reach me?", "Tanker requests for localities with low supply hours are approved by the control room, assigned a driver and a registration, and dispatched within the operating day in most cases. The tracking pipeline — Requested → Approved → Assigned → In Transit → Delivered — updates as the vehicle moves."],
  ["How is water quality tested?", "Samples are taken at filtration plants and hydrants across the eleven towns and tested in the agency laboratory for TDS, residual chlorine, pH, turbidity and E. coli against Pakistan standards. Results are published per locality; a failing sample automatically raises a complaint and an alert to citizens in that area."],
  ["Which payment channels can I use?", "JazzCash, EasyPaisa, debit or credit card, and bank challan at any branch. Payments in this demonstration build are simulated for evaluation purposes; the receipt view and challan format match the agency's printed stationery."],
];

export function FaqList() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="faq-list">
      {FAQS.map(([q, a], i) => (
        <div className={`faq-item ${open === i ? "open" : ""}`} key={i}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)}>
            {q}<Icon name="plus" className="fx" />
          </button>
          <div className="faq-body">{a}</div>
        </div>
      ))}
    </div>
  );
}
