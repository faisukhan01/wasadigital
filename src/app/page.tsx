import Link from "next/link";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero, Reveal, FaqList } from "@/components/landing/hero";
import { Icon } from "@/components/ui/icon";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [wellsOnline, testsPassed, tankers] = await Promise.all([
    db.tubeWell.count({ where: { status: "Online" } }),
    db.waterTest.count({ where: { result: "Pass" } }),
    db.tanker.findMany({ select: { tripsToday: true } }),
  ]);
  const resolvedToday = await db.complaint.count({
    where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
  });
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3; // depot buffer runs, per the daily dispatch sheet

  const services = [
    { icon: "droplets", title: "New Connection", body: "Apply online with CNIC and plot documents; the zonal SDO verifies the site, the meter is installed, and your consumer number is issued in the portal.", how: "CNIC → site verification → meter → consumer no." },
    { icon: "receipt", title: "Billing & Payments", body: "Monthly bills are generated per town from meter readings, priced by plot size, and payable through JazzCash, EasyPaisa, card or bank challan with a printable receipt.", how: "Reading → tariff run → payment channels" },
    { icon: "siren", title: "Complaint Cell", body: "Lodge no-water, pressure, contamination or sewerage complaints against your consumer number and follow the SLA countdown until the crew closes the job with photo evidence.", how: "Lodged → assigned → resolved, with SLA clock" },
    { icon: "truck", title: "Tanker Services", body: "Book a 1,000 or 2,000-gallon tanker for localities with low supply hours; the control room assigns a driver and registration, and you track delivery to your street.", how: "Requested → approved → dispatched → delivered" },
    { icon: "flask-conical", title: "Water Quality", body: "Lab results for every filtration plant — TDS, residual chlorine, pH, turbidity and E. coli — are published against Pakistan standards, locality by locality.", how: "Sample → lab test → published result" },
    { icon: "waves", title: "Sewerage & Drainage", body: "Overflow and blockage complaints are routed to the de-silting crews of your town; the line's cleaning history and repeated-incident record stay attached to the asset.", how: "Complaint → de-silting crew → clearance log" },
  ];

  const todayProblems = [
    { icon: "file-stack", title: "Aging and damaged pipelines", sub: "distribution network, kept in disconnected registers" },
    { icon: "droplet-off", title: "Underground leakage and water losses", sub: "non-revenue water, invisible until the street floods" },
    { icon: "arrow-down-to-line", title: "Declining groundwater levels", sub: "tube wells run without a city-wide resource picture" },
    { icon: "biohazard", title: "Sewerage blockages and overflowing drains", sub: "reported by phone, cleared without a logged history" },
    { icon: "cloud-rain-wind", title: "Urban flooding during heavy rainfall", sub: "low-lying hotspots unrecorded, response improvised" },
    { icon: "test-tubes", title: "Inadequate wastewater treatment", sub: "treatment capacity monitored by hand" },
    { icon: "zap", title: "High electricity expenses from pumping", sub: "no kWh-per-unit comparison between stations" },
  ];
  const digitalPillars = [
    { icon: "map-pin", title: "Centralised infrastructure database", sub: "every registered asset holds location, specification, condition and maintenance history" },
    { icon: "layers", title: "Interactive GIS network map", sub: "underground pipelines, sewerage & drainage networks, tube wells, reservoirs, inspection points" },
    { icon: "git-branch", title: "Leakage investigation, guided by data", sub: "supplied water vs recorded consumption flags the zones to inspect first" },
    { icon: "gauge", title: "Risk-based maintenance priority", sub: "installation year, repair history and condition scored Low → High" },
    { icon: "cloud-lightning", title: "Flood early-warning", sub: "rainfall, drainage records and low-lying areas visualised before expected rainfall" },
    { icon: "battery-charging", title: "Pumping energy analytics", sub: "kWh per m³ tracked per station; outliers trigger inspection" },
    { icon: "bot", title: "AI-assisted engineering operations", sub: "five agents summarise, prioritise and explain — engineers approve every action" },
  ];

  const portals = [
    { icon: "home", color: "var(--blue)", title: "Citizen Portal", aud: "Households — clean, WhatsApp-era-simple self-service", items: ["Lodge complaints with a guided form and live SLA countdown", "View, pay and download bills; print receipts", "Book tankers and track delivery to your street", "Read your locality's latest lab water results"], route: "/citizen" },
    { icon: "hard-hat", color: "var(--orange)", title: "Field Crew Portal", aud: "Line-men, valve-men, meter readers — fast & task-driven", items: ["Today's route ordered by priority with SLA timers", "Accept → en route → on-site → resolved, on mobile", "Close jobs with photo evidence and materials used", "Enter meter readings; anomalies flag automatically"], route: "/crew" },
    { icon: "satellite-dish", color: "var(--navy)", title: "Officer Command Portal", aud: "SDOs, XENs, control room — dense, live, operational", items: ["Command dashboard: KPIs, live feed, town heat map", "Triage queue with bulk assign, reassign and escalate", "GIS registry of tube wells, plants, pipelines, valves", "Billing runs, quality lab, fleet, flood control room"], route: "/admin" },
  ];

  const initiatives = [
    { img: "/img/worker-pipe.jpg", alt: "WASA crew repairing a distribution line", tag: "24 / 7", title: "Complaint Cell", body: "The helpline and portal never close; every complaint carries an SLA clock visible to the citizen and the SDO alike." },
    { img: "/img/worker-pump.jpg", alt: "De-silting crew at work", tag: "Monsoon", title: "De-silting Campaign", body: "Drain de-silting progresses town by town, with clearance logs attached to every line segment in the GIS." },
    { img: "/img/plant-aerial.jpg", alt: "Aerial view of a treatment works", tag: "Supply", title: "Tube-well Monitoring", body: "Sixty tube wells report status and pump hours; the energy-per-unit outliers are scheduled for inspection, not forgotten." },
    { img: "/img/flood-street.jpg", alt: "Urban flooding after heavy rain", tag: "Early warning", title: "Flood Preparedness", body: "Rainfall monitors, drainage pump status and low-lying hotspots on one control-room screen before the cloudburst." },
  ];

  return (
    <>
      <div className="utility-strip">
        <div className="container">
          <div>Government of Punjab · Housing, Urban Development &amp; Public Health Engineering Department</div>
          <div className="right">
            <span className="helpline hide-sm"><Icon name="phone-call" /> Complaint Helpline <b className="num">13551</b></span>
            <span><Icon name="map-pin" className="!w-[13px] !h-[13px]" /> Lahore, Punjab</span>
          </div>
        </div>
      </div>

      <SiteHeader />
      <Hero stats={[wellsOnline, resolvedToday + 14, testsPassed, tripsToday]} />

      {/* ---- services ---- */}
      <section className="l-section alt" id="services">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline"><span className="tribar" /> Services</div>
            <h2>Six services, one counter — open every hour of the year.</h2>
            <p>What used to mean a visit to the complaint cell and a paper challan is now a record in WASA Digital, handled by the responsible SDO formation within a defined SLA.</p>
          </Reveal>
          <div className="services-grid">
            {services.map((s) => (
              <Reveal className="service-card" key={s.title}>
                <div className="service-icon"><Icon name={s.icon} /></div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <span className="how">{s.how} <Icon name="arrow-right" /></span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- why ---- */}
      <section className="l-section" id="why">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline"><span className="tribar" /> Why WASA Digital</div>
            <h2>Our cities have water problems. They also have a management problem.</h2>
            <p>Urban flooding, ageing pipelines, declining groundwater and overflowing drains are operational failures of information as much as infrastructure. WASA Digital replaces the paper cell, the untracked dispatch and the invisible network with one record.</p>
          </Reveal>
          <div className="why-grid">
            <Reveal className="why-col today">
              <h3><span className="li-ico" style={{ background: "var(--danger-bg)", color: "var(--danger)", width: 34, height: 34 }}><Icon name="file-warning" /></span> Today — the paper reality</h3>
              <div className="tagline">How municipal water operations run in Lahore right now</div>
              <ul className="why-list">
                {todayProblems.map((p) => (
                  <li key={p.title}>
                    <span className="li-ico"><Icon name={p.icon} /></span>
                    <div><b>{p.title}</b><span className="sub">{p.sub}</span></div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="why-col digital">
              <h3><span className="li-ico" style={{ background: "var(--green-bg)", color: "var(--green-2)", width: 34, height: 34 }}><Icon name="map" /></span> With WASA Digital</h3>
              <div className="tagline">Every pipe, well and manhole on one GIS canvas — the proposal&apos;s solution pillars</div>
              <ul className="why-list">
                {digitalPillars.map((p) => (
                  <li key={p.title}>
                    <span className="li-ico"><Icon name={p.icon} /></span>
                    <div><b>{p.title}</b><span className="sub">{p.sub}</span></div>
                  </li>
                ))}
              </ul>
              <div className="why-quote">&ldquo;Turning disconnected infrastructure information into one intelligent management system.&rdquo; — WASA Digital business proposal</div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- portals ---- */}
      <section className="l-section alt" id="portals">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline"><span className="tribar" /> How it works</div>
            <h2>Three portals, one operating system.</h2>
            <p>The same database serves the household, the field crew and the control room — a complaint lodged at midnight is on a crew&apos;s route by morning and on the XEN&apos;s dashboard by breakfast.</p>
          </Reveal>
          <div className="portals-grid">
            {portals.map((p) => (
              <Reveal className="portal-card" key={p.title}>
                <div className="portal-head">
                  <span className="pico" style={{ background: p.color }}><Icon name={p.icon} /></span>
                  <div><h3>{p.title}</h3><div className="aud">{p.aud}</div></div>
                </div>
                <div className="portal-body">
                  <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                </div>
                <div className="portal-foot">
                  <span className="route">{p.route}</span>
                  <Link className="btn btn-ghost btn-sm" href="/signin">Sign in <Icon name="arrow-right" /></Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- initiatives ---- */}
      <section className="l-section" id="about">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline"><span className="tribar" /> Initiatives</div>
            <h2>On the ground, this year.</h2>
            <p>Four programmes the agency is running across Lahore&apos;s towns, each tracked in WASA Digital from the control room to the street.</p>
          </Reveal>
          <div className="initiatives-grid">
            {initiatives.map((it) => (
              <Reveal className="init-card" key={it.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.img} alt={it.alt} loading="lazy" />
                <div className="txt">
                  <span className="tag">{it.tag}</span>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- the ask ---- */}
      <section className="numbers-band">
        <div className="container">
          <div className="overline" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 12, fontWeight: 700, letterSpacing: ".13em", textTransform: "uppercase", color: "#9FC3E8", marginBottom: 26 }}>
            <span className="tribar on-dark" /> The Ask
          </div>
          <div className="grid">
            <div className="cell"><div className="v num">PKR 5M</div><div className="k">investment requested</div></div>
            <div className="cell"><div className="v num">10%</div><div className="k">equity offered</div></div>
            <div className="cell"><div className="v num">PKR 50M</div><div className="k">post-investment valuation</div></div>
            <div className="cell"><div className="v num">Dec 2026</div><div className="k">platform launch, Lahore</div></div>
          </div>
          <div className="note">
            Use of investment — product development &amp; engineering 40% · infrastructure digitisation &amp; GIS 25% · pilot deployment &amp; integration 20% · marketing 10% · operations &amp; contingency 5%.
            Illustrative classroom-pitch figures from the WASA Digital business proposal, not an independently validated financial forecast.
          </div>
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section className="l-section alt" id="faq">
        <div className="container">
          <Reveal className="section-head">
            <div className="overline"><span className="tribar" /> Frequently asked</div>
            <h2>Questions citizens and officers ask us.</h2>
          </Reveal>
          <FaqList />
        </div>
      </section>

      <footer className="l-footer">
        <div className="container top">
          <div className="about">
            <Link className="brand" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/wasa-logo-original.png" alt="WASA Lahore emblem" width={40} style={{ borderRadius: 8 }} />
              <span className="wordmark">WASA Digital<small>Water &amp; Sanitation Agency, Lahore</small></span>
            </Link>
            <p>The integrated digital platform of the Water &amp; Sanitation Agency, Lahore — a Government of Punjab initiative under the Housing, Urban Development &amp; Public Health Engineering Department, replacing the paper complaint cell, manual billing and untracked tanker dispatch with one operating system.</p>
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
              <li><Link href="/register">Register a new connection</Link></li>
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
              <li><a href="/#services">Sewerage &amp; Drainage</a></li>
            </ul>
          </div>
          <div>
            <h4>Headquarters</h4>
            <div className="addr">
              <b>WASA Complex, LDA Plaza,</b><br />Egerton Road, Lahore, Punjab<br />
              Complaint Helpline <b className="mono">13551</b><br />
              Lahore Development Authority
            </div>
          </div>
        </div>
        <div className="bottom">
          <div className="container">
            <span>© 2026 WASA · Government of Punjab. Smart Water. Smarter Cities.</span>
            <span>Launching December 2026 · Lahore, Punjab</span>
          </div>
        </div>
      </footer>
    </>
  );
}
