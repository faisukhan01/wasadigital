import Link from "next/link";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/landing/site-header";
import { VideoHero, Reveal, CountUp } from "@/components/landing/hero";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [wells, testsPassed, tankers, tripsAgg] = await Promise.all([
    db.tubeWell.count({ where: { status: "Online" } }),
    db.waterTest.count({ where: { result: "Pass" } }),
    db.tanker.findMany({ select: { tripsToday: true } }),
    db.complaint.count({ where: { status: { in: ["Resolved", "Closed"] } } }),
  ]);
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3; // depot buffer runs, per the daily dispatch sheet

  const liveStats: { icon: string; value: number; k: string }[] = [
    { icon: "droplets", value: wells, k: "Tube wells online right now" },
    { icon: "flask-conical", value: testsPassed, k: "Water quality tests passed" },
    { icon: "truck", value: tripsToday, k: "Tanker trips dispatched today" },
    { icon: "check-circle-2", value: tripsAgg, k: "Complaints resolved to date" },
  ];

  const services: { icon: string; h: string; p: string; meta: string; mi: string }[] = [
    { icon: "siren", h: "Complaint Cell", p: "No water, low pressure, sewerage overflow or a broken meter — lodge it in a guided form and watch the SLA clock until the crew closes it with photo evidence.", meta: "Avg resolution 26h", mi: "timer" },
    { icon: "receipt", h: "Billing & Payments", p: "Monthly bills from your meter reading under the town tariff. Pay by JazzCash, EasyPaisa, card or bank challan and print the receipt.", meta: "JazzCash · EasyPaisa · Card", mi: "credit-card" },
    { icon: "truck", h: "Tanker Service", p: "Book a 1,000 or 2,000-gallon tanker for localities with low supply hours and track it from approval to delivery on your street.", meta: "Tracked to your street", mi: "map-pin" },
    { icon: "flask-conical", h: "Water Quality Reports", p: "Samples from filtration plants and hydrants in your town, tested against Pakistan standards for TDS, chlorine, pH, turbidity and E. coli.", meta: "Published per locality", mi: "map" },
    { icon: "file-plus-2", h: "New Connections", p: "Apply online with your CNIC and plot documents. The zonal SDO verifies, the tap and meter are installed, and your consumer number is issued in the portal.", meta: "Track application status", mi: "git-branch" },
    { icon: "map", h: "GIS Network", p: "The agency's underground network — pipelines, tube wells, reservoirs and valves — registered on a live map with condition and maintenance history.", meta: "60+ tube wells mapped", mi: "database" },
  ];

  return (
    <>
      <SiteHeader />
      <VideoHero />

      {/* ---- live figures ---- */}
      <section className="lsection tight" id="live" style={{ background: "#fff", borderBottom: "1px solid var(--line)" }}>
        <div className="container">
          <Reveal className="vstats">
            {liveStats.map((s) => (
              <div className="vstat" key={s.k}>
                <span className="ico"><Icon name={s.icon} /></span>
                <span>
                  <span className="v num"><CountUp target={s.value} /></span>
                  <span className="k" style={{ display: "block" }}>{s.k}</span>
                </span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---- services ---- */}
      <section className="lsection" id="services" style={{ background: "var(--bg)" }}>
        <div className="container">
          <Reveal className="lsec-head">
            <span className="kicker">What you can do</span>
            <h2>Every service of the agency, <span className="grad-text">in one account.</span></h2>
            <p>From the midnight no-water complaint to the morning bill — the services every connection in Lahore is entitled to, now digital and trackable.</p>
          </Reveal>
          <div className="svc-grid">
            {services.map((s, i) => (
              <Reveal className="svc" key={s.h} >
                <div style={{ transitionDelay: `${i * 40}ms` }}>
                  <span className="ico"><Icon name={s.icon} /></span>
                  <h3>{s.h}</h3>
                  <p>{s.p}</p>
                  <span className="meta"><Icon name={s.mi} /> {s.meta}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- portals band ---- */}
      <section className="lsection" id="portals" style={{ background: "var(--bg)" }}>
        <div className="container">
          <Reveal>
            <div className="pband">
              <div className="band-head">
                <div>
                  <h2>One platform. Three doors —<br />one for every team that runs the water.</h2>
                  <p>A complaint lodged at midnight is on a crew&apos;s morning route and on the XEN&apos;s dashboard by breakfast, because all three portals read the same live record.</p>
                </div>
                <Link className="btn btn-on-dark" href="/signin">Open a portal <Icon name="arrow-right" /></Link>
              </div>
              <div className="pband-grid">
                <div className="pglass">
                  <span className="ico"><Icon name="home" /></span>
                  <h3>Citizen Portal</h3>
                  <p>Lodge complaints, pay bills, book tankers and read your locality&apos;s water results — WhatsApp-era simple.</p>
                  <Link href="/register">Create your account <Icon name="arrow-right" /></Link>
                </div>
                <div className="pglass">
                  <span className="ico"><Icon name="hard-hat" /></span>
                  <h3>Field Crew Portal</h3>
                  <p>Today&apos;s route ordered by priority with SLA timers; close jobs with photo evidence on mobile.</p>
                  <Link href="/signin">Sign in <Icon name="arrow-right" /></Link>
                </div>
                <div className="pglass">
                  <span className="ico"><Icon name="satellite-dish" /></span>
                  <h3>Officer Command Portal</h3>
                  <p>Command dashboard, triage queue, GIS registry, billing runs, quality lab and flood control — live.</p>
                  <Link href="/signin">Sign in <Icon name="arrow-right" /></Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- final CTA ---- */}
      <section className="lsection tight" style={{ background: "var(--bg)", paddingBottom: 96 }}>
        <div className="container">
          <Reveal>
            <div className="cta-final">
              <div>
                <h2>Water problems don&apos;t wait for office hours. <span className="grad-text">Neither do we.</span></h2>
                <p>Lodge a complaint in two minutes, or sign in and see everything about your connection.</p>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link className="btn btn-primary btn-lg" href="/register">Register a Complaint</Link>
                <Link className="btn btn-ghost btn-lg" href="/signin">Sign in</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- light minimal footer ---- */}
      <footer className="l-footer">
        <div className="container top">
          <div>
            <Link className="brand" href="/" aria-label="WASA Digital home">
              <Emblem size={48} />
              <span className="wordmark">WASA Digital</span>
            </Link>
            <p className="tagline">The integrated digital platform of the Water &amp; Sanitation Agency, Lahore — a Government of Punjab initiative.<br />
              <span style={{ fontSize: 11.5, color: "#8A99B0" }}>Project by <b style={{ color: "#42536B" }}>Faisal Arslan Khan</b> · L1F24BSSE0297 · BSSE final-year project</span>
            </p>
          </div>
          <nav className="links" aria-label="Footer">
            <Link href="/register">Citizen Portal</Link>
            <Link href="/signin">Field Crew Portal</Link>
            <Link href="/signin">Officer Portal</Link>
            <a href="/#services">Services</a>
          </nav>
          <div className="hl">
            <span className="hv num">13551</span>
            <span className="hk">Complaint helpline · 24/7</span>
          </div>
        </div>
        <div className="bottom">
          <div className="container">
            <span>© 2026 WASA · GOVERNMENT OF PUNJAB</span>
            <span><b>SMART WATER. SMARTER CITIES.</b> — LAHORE</span>
          </div>
        </div>
      </footer>
    </>
  );
}
