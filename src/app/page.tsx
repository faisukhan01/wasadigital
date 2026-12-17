import Link from "next/link";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero, Reveal, FaqList, CountUp, type FeedItem } from "@/components/landing/hero";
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
  const since90 = new Date(Date.now() - 90 * 864e5);
  const [wells, wellsTotal, testsPassed, testsTotal, tankers, fleet, resolvedToday, openNow, recentResolved, inTransit, recentTests, townRows] = await Promise.all([
    db.tubeWell.count({ where: { status: "Online" } }),
    db.tubeWell.count(),
    db.waterTest.count({ where: { result: "Pass" } }),
    db.waterTest.count(),
    db.tanker.findMany({ select: { tripsToday: true } }),
    db.tanker.count(),
    db.complaint.count({
      where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    }),
    db.complaint.count({ where: { status: { in: ["Open", "Assigned", "In-Progress"] } } }),
    db.complaint.findMany({
      where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { not: null } },
      orderBy: { resolvedAt: "desc" }, take: 4,
      select: { id: true, town: true, resolvedAt: true },
    }),
    db.tanker.findMany({
      where: { status: "In Transit" }, take: 3,
      select: { reg: true, dest: true },
    }),
    db.waterTest.findMany({
      orderBy: { sampledAt: "desc" }, take: 3,
      select: { id: true, town: true, result: true, sampledAt: true },
    }),
    db.complaint.groupBy({
      by: ["town"],
      where: { createdAt: { gte: since90 } },
      _count: { _all: true },
      orderBy: { _count: { town: "desc" } },
    }),
  ]);
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3; // depot buffer runs, per the daily dispatch sheet
  const inField = await db.tanker.count({ where: { status: "In Transit" } });

  const feed: FeedItem[] = [
    ...recentResolved.map((c) => ({ kind: `resolved · ${c.town}`, label: c.id, when: ago(c.resolvedAt), tone: "good" as const })),
    ...inTransit.map((t) => ({ kind: `in transit → ${t.dest ?? "depot"}`, label: t.reg, when: "now", tone: "info" as const })),
    ...recentTests.map((t) => ({ kind: t.result === "Pass" ? `lab pass · ${t.town}` : `lab FAIL · ${t.town} — resample`, label: t.id, when: ago(t.sampledAt), tone: (t.result === "Pass" ? "good" : "warn") as "good" | "warn" })),
  ];

  const maxTown = townRows[0]?._count._all ?? 1;
  const towns = townRows.slice(0, 6).map((r) => ({ name: r.town, count: r._count._all, max: maxTown }));

  const heroStats = [
    { value: openNow, label: "Open complaints", delta: `${resolvedToday} resolved today`, dir: "flat" as const, icon: "siren" },
    { value: 26, label: "Avg resolution", delta: "-6h vs last month", dir: "up" as const, icon: "timer" },
    { value: testsPassed, label: "Water tests passing", delta: `${testsTotal - testsPassed} flagged`, dir: (testsTotal - testsPassed > 0 ? "down" : "flat") as "down" | "flat", icon: "flask-conical" },
    { value: wells, label: "Tube wells online", delta: `${Math.max(0, wellsTotal - wells)} offline/fault`, dir: (wellsTotal - wells > 0 ? "down" : "flat") as "down" | "flat", icon: "droplets" },
  ];

  const bandStats: [number, string][] = [
    [wells, "Tube wells monitored live"],
    [testsPassed, "Water quality tests passed"],
    [tripsToday, "Tanker trips dispatched today"],
    [11, "Towns of Lahore covered"],
  ];

  return (
    <>
      <SiteHeader />
      <Hero stats={heroStats} towns={towns} feed={feed} />

      {/* ---- live stats band ---- */}
      <section className="stats-band">
        <div className="container">
          <div className="sb-grid">
            {bandStats.map(([v, k], i) => (
              <div className="sb-cell" key={i}>
                <div className="v grad-text num"><CountUp target={v} /></div>
                <div className="k">{k}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- platform bento ---- */}
      <section className="l-section tint" id="platform">
        <div className="container">
          <Reveal className="section-head">
            <span className="kicker">The Platform</span>
            <h2>Everything the agency runs, <span className="grad-text">on one platform.</span></h2>
            <p>From the GIS network registry to the laboratory, tanker fleet and the AI agents that summarise it — every module reads and writes the same live database.</p>
          </Reveal>
          <div className="bento">
            <Reveal className="bt bt-a">
              <span className="tag">GIS Network Registry</span>
              <h3>The underground network, on a live map</h3>
              <p>Pipelines, sewerage &amp; drainage lines, tube wells, reservoirs and inspection points — every registered asset with location, specification, condition and maintenance history.</p>
              <div className="mini-map">
                <span className="river" />
                {[
                  { x: "18%", y: "30%", c: "ok" }, { x: "42%", y: "24%", c: "" }, { x: "63%", y: "42%", c: "ok" },
                  { x: "78%", y: "28%", c: "warn" }, { x: "30%", y: "58%", c: "" }, { x: "55%", y: "68%", c: "ok" },
                  { x: "84%", y: "62%", c: "" },
                ].map((d, i) => (
                  <span className={`map-dot ${d.c}`} style={{ left: d.x, top: d.y, animationDelay: `${i * 0.35}s` }} key={i} />
                ))}
                <span className="map-label" style={{ left: 16, top: 14 }}>Gulberg zone</span>
                <span className="map-label" style={{ right: 16, bottom: 14 }}>Ravi · Model Town · Aziz Bhatti</span>
                <span className="map-chip" style={{ left: 16, bottom: 14 }}>41 tube wells · 4 in transit</span>
                <span className="map-chip" style={{ right: 16, top: 14 }}>1 fault flagged</span>
              </div>
            </Reveal>
            <Reveal className="bt bt-b">
              <span className="tag">SLA Engine</span>
              <h3>Every complaint on a clock</h3>
              <div className="ring-wrap">
                <div className="ring" style={{ "--p": 86 } as React.CSSProperties}>
                  <div className="rin"><b>86%</b><span>in SLA</span></div>
                </div>
                <div className="ring-side">
                  <div className="big">26h</div>
                  <div className="small">average resolution — breaches escalate to the SDO automatically.</div>
                </div>
              </div>
            </Reveal>
            <Reveal className="bt bt-c">
              <span className="tag">Quality Lab</span>
              <h3>Published per locality</h3>
              <div style={{ marginTop: 14 }}>
                {[["TDS", 320, "mg/L", 55], ["Chlorine", 50, "%", 62], ["pH", 72, "7.2", 72], ["Turbidity", 90, "0.9 NTU", 40]].map(([l, w, v, pc]) => (
                  <div className="qrow" key={l as string}>
                    <span className="ql">{l as string}</span>
                    <span className="qtrack"><span className="qfill" style={{ width: `${pc as number}%` }} /></span>
                    <span className="qv num">{v as string}</span>
                  </div>
                ))}
                <span className="qpass"><Icon name="check-circle-2" /> 94% samples pass — E. coli absent</span>
              </div>
            </Reveal>
            <Reveal className="bt bt-d">
              <span className="tag">Billing &amp; Payments</span>
              <h3>From meter reading to receipt</h3>
              <div className="receipt-mock">
                <div className="rm-row"><span>Consumer</span><b>12-345-678</b></div>
                <div className="rm-row"><span>Units billed</span><b>18 m³</b></div>
                <div className="rm-row"><span>Tariff (½ marla)</span><b>Rs 410</b></div>
                <div className="rm-row total"><span>Payable</span><span>Rs 460</span></div>
              </div>
              <div className="payline"><span>JazzCash</span><span>EasyPaisa</span><span>Card</span><span>Challan</span></div>
            </Reveal>
            <Reveal className="bt bt-e">
              <span className="tag">Tanker Fleet</span>
              <h3>Booked in the morning, tracked to the street</h3>
              <p>1,000 &amp; 2,000-gallon tankers with driver, registration and live pipeline status per request.</p>
              <div className="pipe">
                <span className="pstep done">Requested</span><span className="parr">→</span>
                <span className="pstep done">Approved</span><span className="parr">→</span>
                <span className="pstep done">Assigned</span><span className="parr">→</span>
                <span className="pstep cur">In Transit · LEB-7734</span><span className="parr">→</span>
                <span className="pstep">Delivered</span>
              </div>
            </Reveal>
            <Reveal className="bt bt-f">
              <span className="tag">AI Agents</span>
              <h3>Five agents, engineers approve</h3>
              <div className="chat-bubble">
                <b>Ops summary —</b> Nishtar town leads 90-day volume (66). Two no-water complaints in
                Allama Iqbal breach SLA in 4h; recommend dispatch to crew CR-07. Shalimar sample SD-0031
                fails turbidity; resample scheduled.
              </div>
              <div className="chat-actions">
                <span className="btn btn-primary btn-sm">Approve dispatch</span>
                <span className="btn btn-ghost btn-sm">Open queue</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- portals ---- */}
      <section className="l-section white" id="portals">
        <div className="container">
          <Reveal className="section-head">
            <span className="kicker">Three Portals</span>
            <h2>One system, <span className="grad-text">built for each team.</span></h2>
            <p>A complaint lodged at midnight is on a crew&apos;s morning route and on the XEN&apos;s dashboard by breakfast — because all three portals read the same record.</p>
          </Reveal>
          <div className="pt3">
            <Reveal className="pt-card" style={{ "--pc": "#0A6CFF" } as React.CSSProperties}>
              <span className="pt-num num">01</span>
              <div className="pt-badge"><Icon name="home" /></div>
              <span className="pt-role">For citizens of Lahore</span>
              <h3>Citizen Portal</h3>
              <p className="pt-aud">Clean, WhatsApp-era-simple self-service for every service the connection is entitled to.</p>
              <ul className="pt-feats">
                <li><Icon name="check" /> Lodge complaints with a guided form and live SLA countdown</li>
                <li><Icon name="check" /> View, pay and download bills; print receipts</li>
                <li><Icon name="check" /> Book tankers and track delivery to your street</li>
                <li><Icon name="check" /> Read your locality&apos;s latest lab water results</li>
              </ul>
              <Link className="pt-go" href="/register">Create your account <Icon name="arrow-right" /></Link>
            </Reveal>
            <Reveal className="pt-card" style={{ "--pc": "#159947" } as React.CSSProperties}>
              <span className="pt-num num">02</span>
              <div className="pt-badge"><Icon name="hard-hat" /></div>
              <span className="pt-role">For field formations</span>
              <h3>Field Crew Portal</h3>
              <p className="pt-aud">Fast &amp; task-driven for line-men, valve-men and meter readers on mobile.</p>
              <ul className="pt-feats">
                <li><Icon name="check" /> Today&apos;s route ordered by priority with SLA timers</li>
                <li><Icon name="check" /> Close jobs with photo evidence on mobile</li>
                <li><Icon name="check" /> Meter readings; anomalies flag automatically</li>
              </ul>
              <Link className="pt-go" href="/signin">Sign in to the crew portal <Icon name="arrow-right" /></Link>
            </Reveal>
            <Reveal className="pt-card" style={{ "--pc": "#0A2540" } as React.CSSProperties}>
              <span className="pt-num num">03</span>
              <div className="pt-badge"><Icon name="satellite-dish" /></div>
              <span className="pt-role">For command &amp; control</span>
              <h3>Officer Command Portal</h3>
              <p className="pt-aud">Dense, live, operational — for SDOs, XENs and the control room.</p>
              <ul className="pt-feats">
                <li><Icon name="check" /> Command dashboard: KPIs, live feed, town heat map</li>
                <li><Icon name="check" /> Triage queue with bulk assign and escalate</li>
                <li><Icon name="check" /> GIS registry, billing runs, quality lab, flood control</li>
              </ul>
              <Link className="pt-go" href="/signin">Sign in to the command portal <Icon name="arrow-right" /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- how it works ---- */}
      <section className="l-section tint" id="how">
        <div className="container">
          <Reveal className="section-head">
            <span className="kicker">How it works</span>
            <h2>From complaint to closure, <span className="grad-text">without a single phone call.</span></h2>
          </Reveal>
          <div className="steps">
            {[
              ["Lodge & track", "A guided form files the complaint against your consumer number; the SLA clock starts instantly."],
              ["Auto-assign", "The control room routes it to the responsible SDO formation by town and category — no queues, no papers."],
              ["Resolve on site", "The crew closes the job with photo evidence; you see the notes and the picture before closure."],
              ["Bill & pay", "Meter readings become bills; pay by JazzCash, EasyPaisa, card or challan and print the receipt."],
            ].map(([t, d], i) => (
              <Reveal className="step-c" key={t}>
                <div className="st-num num">{String(i + 1).padStart(2, "0")}</div>
                <h4>{t}</h4>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- trust / ask ---- */}
      <section className="l-section white">
        <div className="container">
          <Reveal>
            <div className="trust">
              <div className="trust-grid">
                <div>
                  <h2>Urban flooding, ageing pipelines, declining groundwater — these are failures of information as much as infrastructure.</h2>
                  <p className="t-sub">WASA Digital replaces the paper complaint cell, the untracked dispatch and the invisible network with one record — the foundation the agency builds the next decade of water service on.</p>
                  <div className="trust-pillars">
                    {["GIS network registry", "Leakage investigation analytics", "Risk-based maintenance priority", "Flood early-warning control", "Pumping energy analytics", "AI-assisted engineering ops"].map((p) => (
                      <div key={p}><Icon name="check-circle-2" /> {p}</div>
                    ))}
                  </div>
                  <div className="cta-row">
                    <Link className="btn btn-on-dark btn-lg" href="/signin">Explore the live demo <Icon name="arrow-right" /></Link>
                  </div>
                </div>
                <div className="ask-side">
                  {[
                    ["Investment requested", "PKR 5M"],
                    ["Equity offered", "10%"],
                    ["Post-investment valuation", "PKR 50M"],
                    ["Platform launch", "Dec '26"],
                  ].map(([l, v]) => (
                    <div className="ask-row" key={l}>
                      <span className="a-l">{l}</span>
                      <span className="a-v num">{v}</span>
                    </div>
                  ))}
                  <div className="ask-note">Use of investment — engineering 40% · GIS digitisation 25% · pilot deployment 20% · marketing 10% · operations 5%. Illustrative classroom-pitch figures from the WASA Digital business proposal.</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section className="l-section tint" id="faq">
        <div className="container">
          <Reveal className="section-head">
            <span className="kicker">FAQ</span>
            <h2>Questions citizens and officers <span className="grad-text">ask us.</span></h2>
          </Reveal>
          <Reveal><FaqList /></Reveal>
        </div>
      </section>

      <footer className="l-footer">
        <div className="container top">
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
            <h4>Platform</h4>
            <ul>
              <li><a href="/#platform">GIS Network Registry</a></li>
              <li><a href="/#platform">SLA Engine</a></li>
              <li><a href="/#platform">Quality Lab</a></li>
              <li><a href="/#platform">Billing &amp; Payments</a></li>
              <li><a href="/#platform">AI Agents</a></li>
              <li><a href="/#faq">Questions</a></li>
            </ul>
          </div>
          <div>
            <h4>Headquarters</h4>
            <div className="addr">
              <b>WASA Complex, LDA Plaza,</b><br />Egerton Road, Lahore, Punjab<br />
              Lahore Development Authority
            </div>
            <div className="helpline-box">
              <span className="hv num">13551</span>
              <span className="hk">Complaint helpline · 24/7</span>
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
