import Link from "next/link";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero, Reveal, FaqList, Ticker } from "@/components/landing/hero";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";

export const dynamic = "force-dynamic";

function ago(t: Date | null): string {
  if (!t) return "";
  const m = Math.max(1, Math.round((Date.now() - t.getTime()) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export default async function LandingPage() {
  const [wellsOnline, testsPassed, tankers, resolvedToday, recentResolved, inTransit, recentTests] = await Promise.all([
    db.tubeWell.count({ where: { status: "Online" } }),
    db.waterTest.count({ where: { result: "Pass" } }),
    db.tanker.findMany({ select: { tripsToday: true } }),
    db.complaint.count({
      where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    }),
    db.complaint.findMany({
      where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { not: null } },
      orderBy: { resolvedAt: "desc" }, take: 5,
      select: { id: true, town: true, resolvedAt: true },
    }),
    db.tanker.findMany({
      where: { status: "In Transit" }, take: 4,
      select: { reg: true, dest: true },
    }),
    db.waterTest.findMany({
      orderBy: { sampledAt: "desc" }, take: 4,
      select: { id: true, town: true, result: true, sampledAt: true },
    }),
  ]);
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3; // depot buffer runs, per the daily dispatch sheet

  const tickerItems: { kind: string; label: string; when: string; tone: "good" | "warn" | "info" }[] = [
    ...recentResolved.map((c) => ({ kind: `resolved · ${c.town}`, label: c.id, when: ago(c.resolvedAt), tone: "good" as const })),
    ...inTransit.map((t) => ({ kind: `in transit → ${t.dest ?? "depot"}`, label: t.reg, when: "now", tone: "info" as const })),
    ...recentTests.map((t) => ({ kind: t.result === "Pass" ? `lab pass · ${t.town}` : `lab FAIL · ${t.town} — resample`, label: t.id, when: ago(t.sampledAt), tone: (t.result === "Pass" ? "good" : "warn") as "good" | "warn" })),
  ];

  const services = [
    { icon: "droplets", title: "New Connection", body: "Apply online with CNIC and plot documents; the zonal SDO verifies the site, the meter is installed, and your consumer number is issued in the portal.", flow: "CNIC → site verification → meter → consumer no." },
    { icon: "receipt", title: "Billing & Payments", body: "Monthly bills are generated per town from meter readings, priced by plot size, and payable through JazzCash, EasyPaisa, card or bank challan with a printable receipt.", flow: "Reading → tariff run → payment channels" },
    { icon: "siren", title: "Complaint Cell", body: "Lodge no-water, pressure, contamination or sewerage complaints against your consumer number and follow the SLA countdown until the crew closes the job with photo evidence.", flow: "Lodged → assigned → resolved, with SLA clock" },
    { icon: "truck", title: "Tanker Services", body: "Book a 1,000 or 2,000-gallon tanker for localities with low supply hours; the control room assigns a driver and registration, and you track delivery to your street.", flow: "Requested → approved → dispatched → delivered" },
    { icon: "flask-conical", title: "Water Quality", body: "Lab results for every filtration plant — TDS, residual chlorine, pH, turbidity and E. coli — are published against Pakistan standards, locality by locality.", flow: "Sample → lab test → published result" },
    { icon: "waves", title: "Sewerage & Drainage", body: "Overflow and blockage complaints are routed to the de-silting crews of your town; the line's cleaning history and repeated-incident record stay attached to the asset.", flow: "Complaint → de-silting crew → clearance log" },
  ];

  const pillars = [
    { icon: "map-pin", title: "Centralised infrastructure database", sub: "every registered asset holds location, specification, condition and maintenance history" },
    { icon: "layers", title: "Interactive GIS network map", sub: "underground pipelines, sewerage & drainage networks, tube wells, reservoirs, inspection points" },
    { icon: "git-branch", title: "Leakage investigation, guided by data", sub: "supplied water vs recorded consumption flags the zones to inspect first" },
    { icon: "gauge", title: "Risk-based maintenance priority", sub: "installation year, repair history and condition scored Low → High" },
    { icon: "cloud-lightning", title: "Flood early-warning", sub: "rainfall, drainage records and low-lying areas visualised before expected rainfall" },
    { icon: "battery-charging", title: "Pumping energy analytics", sub: "kWh per m³ tracked per station; outliers trigger inspection" },
    { icon: "bot", title: "AI-assisted engineering operations", sub: "five agents summarise, prioritise and explain — engineers approve every action" },
  ];
  const problemChips = [
    "aging pipelines in disconnected registers",
    "non-revenue water, invisible until the street floods",
    "tube wells run without a city-wide resource picture",
    "blockages cleared without a logged history",
    "urban flooding hotspots unrecorded",
    "pumping energy watched by hand",
  ];

  const portals = [
    { icon: "home", kind: "01 · Citizens of Lahore", title: "Citizen Portal", aud: "Households — clean, WhatsApp-era-simple self-service for every service the connection is entitled to.", items: ["Lodge complaints with a guided form and live SLA countdown", "View, pay and download bills; print receipts", "Book tankers and track delivery to your street", "Read your locality's latest lab water results"], route: "/citizen", register: true },
    { icon: "hard-hat", kind: "02 · Field formations", title: "Field Crew Portal", aud: "Line-men, valve-men, meter readers — fast & task-driven.", items: ["Today's route ordered by priority with SLA timers", "Close jobs with photo evidence on mobile", "Meter readings; anomalies flag automatically"], route: "/crew" },
    { icon: "satellite-dish", kind: "03 · Command & control", title: "Officer Command Portal", aud: "SDOs, XENs, control room — dense, live, operational.", items: ["Command dashboard: KPIs, live feed, town heat map", "Triage queue with bulk assign and escalate", "GIS registry, billing runs, quality lab, flood control"], route: "/admin" },
  ];

  const mosaic = [
    { img: "/img/plant-aerial.jpg", alt: "Aerial view of a water treatment works", tag: "Supply", title: "Tube-well monitoring", body: "Sixty tube wells report status and pump hours; energy outliers get scheduled for inspection.", big: true },
    { img: "/img/worker-pipe.jpg", alt: "WASA crew repairing a distribution line", tag: "24 / 7", title: "Complaint cell", body: "Every complaint carries an SLA clock visible to citizen and SDO alike.", big: false },
    { img: "/img/tanker-lineup.jpg", alt: "WASA tankers lined up at the depot", tag: "Fleet", title: "Tanker dispatch", body: "Assigned a driver and a registration, tracked to the street.", big: false },
    { img: "/img/flood-street.jpg", alt: "Urban flooding after heavy rain", tag: "Monsoon", title: "Flood preparedness", body: "Rainfall, drainage pumps and low-lying hotspots on one screen before the cloudburst.", big: false },
    { img: "/img/lahore-night.jpg", alt: "Lahore at night", tag: "The city", title: "Lahore, eleven towns", body: "One network under one operating system, town by town.", big: false },
  ];

  return (
    <>
      <SiteHeader />
      <Hero stats={[wellsOnline, resolvedToday + 14, testsPassed, tripsToday]} />
      <Ticker items={tickerItems} />

      {/* ---- services: editorial index ---- */}
      <section className="l-section white" id="services">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline">Services</div>
            <h2>Six services, one counter — <em>open every hour of the year.</em></h2>
            <p>What used to mean a visit to the complaint cell and a paper challan is now a record in WASA Digital, handled by the responsible SDO formation within a defined SLA.</p>
          </Reveal>
          <Reveal>
            <div className="svc-index">
              {services.map((s, i) => (
                <div className="svc-row" key={s.title}>
                  <span className="svc-no num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="svc-title">{s.title}</div>
                    <span className="svc-flow mono">{s.flow}</span>
                  </div>
                  <p className="svc-body">{s.body}</p>
                  <span className="svc-arrow"><Icon name="arrow-right" /></span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- why: dark editorial ---- */}
      <section className="l-section dark" id="why">
        <div className="container">
          <div className="why-grid">
            <Reveal>
              <div className="overline">The Shift</div>
              <p className="pull-quote">
                Urban flooding, ageing pipelines, declining groundwater — these are failures of
                information as much as infrastructure. WASA Digital replaces the paper cell, the
                untracked dispatch and the invisible network <em>with one record.</em>
              </p>
              <div className="pull-src">WASA Digital — Business Proposal, 2026</div>
              <div className="fact-chips">
                {problemChips.map((c) => <span key={c}>{c}</span>)}
              </div>
            </Reveal>
            <Reveal>
              <div className="overline">With WASA Digital</div>
              <ul className="pillar-list">
                {pillars.map((p) => (
                  <li key={p.title}>
                    <span className="p-ico"><Icon name={p.icon} /></span>
                    <div><b>{p.title}</b><div className="p-sub">{p.sub}</div></div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- portals: asymmetric panels ---- */}
      <section className="l-section paper" id="portals">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline">How it works</div>
            <h2>Three portals, <em>one operating system.</em></h2>
            <p>The same database serves the household, the field crew and the control room — a complaint lodged at midnight is on a crew&apos;s route by morning and on the XEN&apos;s dashboard by breakfast.</p>
          </Reveal>
          <div className="pt-grid">
            <Reveal>
              <div className="pt-panel" style={{ height: "100%" }}>
                <span className="pt-ghost num">01</span>
                <div className="pt-kind">{portals[0].kind}</div>
                <h3>{portals[0].title}</h3>
                <p className="pt-aud">{portals[0].aud}</p>
                <ul className="pt-list">{portals[0].items.map((it) => <li key={it}>{it}</li>)}</ul>
                <div className="pt-foot">
                  <span className="pt-route">{portals[0].route}</span>
                  <span className="cta">
                    <Link className="btn btn-ghost btn-sm" href="/register">Create account</Link>
                    <Link className="btn btn-primary btn-sm" href="/signin">Sign in <Icon name="arrow-right" /></Link>
                  </span>
                </div>
              </div>
            </Reveal>
            <div className="pt-col">
              {portals.slice(1).map((p) => (
                <Reveal key={p.title}>
                  <div className="pt-panel">
                    <span className="pt-ghost num">{p.kind.slice(0, 2)}</span>
                    <div className="pt-kind">{p.kind}</div>
                    <h3>{p.title}</h3>
                    <p className="pt-aud">{p.aud}</p>
                    <ul className="pt-list">{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                    <div className="pt-foot">
                      <span className="pt-route">{p.route}</span>
                      <span className="cta">
                        <Link className="btn btn-primary btn-sm" href="/signin">Sign in <Icon name="arrow-right" /></Link>
                      </span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- field work mosaic ---- */}
      <section className="l-section white" id="about">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline">Field Work</div>
            <h2>On the ground, <em>this year.</em></h2>
            <p>Four programmes the agency is running across Lahore&apos;s eleven towns, each tracked in WASA Digital from the control room to the street.</p>
          </Reveal>
          <Reveal>
            <div className="mosaic">
              {mosaic.map((m) => (
                <div className={`m-card ${m.big ? "big" : ""}`} key={m.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.img} alt={m.alt} loading="lazy" />
                  <div className="m-cap">
                    <span className="m-tag">{m.tag}</span>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- the ask ---- */}
      <section className="l-section dark">
        <div className="container">
          <Reveal>
            <div className="overline">The Ask</div>
            <div className="ask-grid" style={{ marginTop: 26 }}>
              <div className="ask-cell"><div className="v num">PKR 5<small>M</small></div><div className="k">investment requested</div></div>
              <div className="ask-cell"><div className="v num">10<small>%</small></div><div className="k">equity offered</div></div>
              <div className="ask-cell"><div className="v num">PKR 50<small>M</small></div><div className="k">post-investment valuation</div></div>
              <div className="ask-cell"><div className="v num">Dec &apos;26</div><div className="k">platform launch, Lahore</div></div>
            </div>
            <div className="ask-note">
              Use of investment — product development &amp; engineering 40% · infrastructure digitisation &amp; GIS 25% · pilot deployment &amp; integration 20% · marketing 10% · operations &amp; contingency 5%.
              Illustrative classroom-pitch figures from the WASA Digital business proposal, not an independently validated financial forecast.
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section className="l-section white" id="faq">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline">Frequently asked</div>
            <h2>Questions citizens and officers <em>ask us.</em></h2>
          </Reveal>
          <Reveal><FaqList /></Reveal>
        </div>
      </section>

      <footer className="l-footer">
        <div className="container foot-mark" aria-hidden="true">WASA <span>Digital</span></div>
        <div className="container cols">
          <div className="about">
            <Link className="brand" href="/">
              <Emblem size={46} />
              <span className="wordmark">WASA Digital<small>Water &amp; Sanitation Agency · Lahore</small></span>
            </Link>
            <p>The integrated digital platform of the Water &amp; Sanitation Agency, Lahore — a Government of Punjab initiative under the Housing, Urban Development &amp; Public Health Engineering Department.</p>
            <div className="team-credit">
              <b>Project by Faisal Arslan Khan</b>
              <span className="mono">L1F24BSSE0297 · BS Software Engineering · Final-year project</span>
            </div>
          </div>
          <div>
            <h4>Portals</h4>
            <ul>
              <li><Link href="/signin">Citizen Portal</Link></li>
              <li><Link href="/signin">Field Crew Portal</Link></li>
              <li><Link href="/signin">Officer Command Portal</Link></li>
              <li><Link href="/register">Create citizen account</Link></li>
            </ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              <li><a href="/#services">New Connection</a></li>
              <li><a href="/#services">Billing &amp; Payments</a></li>
              <li><a href="/#services">Complaint Cell</a></li>
              <li><a href="/#services">Tanker Services</a></li>
              <li><a href="/#services">Water Quality</a></li>
              <li><a href="/#faq">Questions</a></li>
            </ul>
          </div>
          <div>
            <h4>Headquarters</h4>
            <div className="addr">
              <b>WASA Complex, LDA Plaza,</b><br />Egerton Road, Lahore, Punjab<br />
              Lahore Development Authority
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="helpline-big num">13551</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(196,210,220,.55)", marginTop: 6 }}>Complaint helpline · 24/7</div>
            </div>
          </div>
        </div>
        <div className="bottom">
          <div className="container">
            <span>© 2026 WASA · GOVERNMENT OF PUNJAB — SMART WATER. SMARTER CITIES.</span>
            <span>LAUNCHING DECEMBER 2026 · LAHORE, PUNJAB</span>
          </div>
        </div>
      </footer>
    </>
  );
}
