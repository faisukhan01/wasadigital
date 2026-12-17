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

export type FeedItem = { label: string; kind: string; when: string; tone: "good" | "warn" | "info" };
const TONE = { good: "#159947", warn: "#F59E0B", info: "#0A6CFF" } as const;

export function Hero({ stats, towns, feed }: {
  stats: { value: number; label: string; delta: string; dir: "up" | "down" | "flat"; icon: string }[];
  towns: { name: string; count: number; max: number }[];
  feed: FeedItem[];
}) {
  return (
    <section className="hero" id="top">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="dotgrid" />
      <div className="container">
        <div className="hero-center">
          <span className="hero-pill"><span className="p-dot" /> Government of Punjab · Smart Water Mission</span>
          <h1>Lahore&apos;s water, finally <span className="grad-text" id="heroGrad">on one screen.</span></h1>
          <p className="hero-sub">
            WASA Digital runs the complaint cell, billing, tanker dispatch, water quality and the
            GIS network of all eleven towns — live, tracked, and resolved on time.
          </p>
          <div className="hero-ctas">
            <Link className="btn btn-primary btn-lg" href="/register"><Icon name="flag" /> Register a Complaint</Link>
            <Link className="btn btn-ghost btn-lg" href="/signin"><Icon name="receipt" /> Pay Your Bill</Link>
          </div>
          <div className="hero-trust">
            <span><Icon name="shield-check" /> Govt of Punjab initiative</span>
            <span><Icon name="radio" /> 24/7 complaint cell</span>
            <span><Icon name="phone-call" /> Helpline 13551</span>
          </div>
        </div>

        <div className="mock">
          <div className="sat sat-1"><Icon name="timer" /> SLA <b>26h</b> avg resolution</div>
          <div className="sat sat-2"><Icon name="flask-conical" /> Water quality <b>94%</b> pass</div>
          <div className="sat sat-3"><Icon name="droplets" /> <b>{stats[3]?.value ?? 41}</b> tube wells online</div>
          <div className="mock-card">
            <div className="mock-bar">
              <span className="m-dot r" /><span className="m-dot y" /><span className="m-dot g" />
              <span className="m-title">wasa.lahore / command-dashboard</span>
              <span className="m-live"><i /> LIVE</span>
            </div>
            <div className="mock-body">
              <div className="mock-kpis">
                {stats.map((s) => (
                  <div className="mk" key={s.label}>
                    <div className="l">{s.label}</div>
                    <div className="v num">{s.value.toLocaleString()}</div>
                    <div className={`d ${s.dir}`}><Icon name={s.dir === "up" ? "trending-up" : s.dir === "down" ? "trending-down" : "minus"} /> {s.delta}</div>
                  </div>
                ))}
              </div>
              <div className="mock-grid">
                <div className="mock-pane">
                  <div className="mp-head"><b>Complaints by town</b><span>LAST 90 DAYS</span></div>
                  {towns.map((t) => (
                    <div className="bar-row" key={t.name}>
                      <span className="bl">{t.name}</span>
                      <span className="btrack"><span className="bfill" style={{ width: `${Math.max(6, Math.round((t.count / t.max) * 100))}%` }} /></span>
                      <span className="bv num">{t.count}</span>
                    </div>
                  ))}
                </div>
                <div className="mock-pane">
                  <div className="mp-head"><b>Live control room</b><span>REAL EVENTS</span></div>
                  {feed.slice(0, 6).map((f, i) => (
                    <div className="feed-row" key={i}>
                      <span className="fdot" style={{ background: TONE[f.tone] }} />
                      <span className="ft"><b>{f.label}</b> {f.kind}</span>
                      <span className="fwhen num">{f.when}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Scroll-reveal wrapper — sections ease in once, then stop observing. */
export function Reveal({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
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
  return <div ref={ref} className={`reveal ${className}`} style={style}>{children}</div>;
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
