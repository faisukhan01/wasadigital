import Link from "next/link";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/landing/site-header";
import { VideoHero, Reveal, CountUp } from "@/components/landing/hero";
import { Icon } from "@/components/ui/icon";
import { Emblem } from "@/components/brand/emblem";
import { LangProvider, T } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const monthAgo = new Date(Date.now() - 30 * 86400e3);
  const [wells, testsPassed, tankers, tripsAgg, monthClosed] = await Promise.all([
    db.tubeWell.count({ where: { status: "Online" } }),
    db.waterTest.count({ where: { result: "Pass" } }),
    db.tanker.findMany({ select: { tripsToday: true } }),
    db.complaint.count({ where: { status: { in: ["Resolved", "Closed"] } } }),
    db.complaint.count({ where: { status: { in: ["Resolved", "Closed"] }, resolvedAt: { gte: monthAgo } } }),
  ]);
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3; // depot buffer runs, per the daily dispatch sheet

  const liveStats: { icon: string; value: number; k: string }[] = [
    { icon: "droplets", value: wells, k: "ls.wells" },
    { icon: "flask-conical", value: testsPassed, k: "ls.tests" },
    { icon: "truck", value: tripsToday, k: "ls.trips" },
    { icon: "check-circle-2", value: tripsAgg, k: "ls.resolved" },
  ];

  const field: { src: string; cap: string; cls: string; icon: string }[] = [
    { src: "/img/worker-pipe.jpg", cap: "fd.cap1", cls: "fig-7", icon: "wrench" },
    { src: "/img/tanker-lineup.jpg", cap: "fd.cap2", cls: "fig-5", icon: "truck" },
    { src: "/img/plant-aerial.jpg", cap: "fd.cap3", cls: "fig-5", icon: "flask-conical" },
    { src: "/img/worker-pump.jpg", cap: "fd.cap4", cls: "fig-5", icon: "gauge" },
    { src: "/img/flood-street.jpg", cap: "fd.cap5", cls: "fig-7", icon: "cloud-rain-wind" },
  ];

  const services: { icon: string; h: string; p: string; meta: string; mi: string }[] = [
    { icon: "siren", h: "sv.1.h", p: "sv.1.p", meta: "sv.1.m", mi: "timer" },
    { icon: "receipt", h: "sv.2.h", p: "sv.2.p", meta: "sv.2.m", mi: "credit-card" },
    { icon: "truck", h: "sv.3.h", p: "sv.3.p", meta: "sv.3.m", mi: "map-pin" },
    { icon: "flask-conical", h: "sv.4.h", p: "sv.4.p", meta: "sv.4.m", mi: "map" },
    { icon: "file-plus-2", h: "sv.5.h", p: "sv.5.p", meta: "sv.5.m", mi: "git-branch" },
    { icon: "map", h: "sv.6.h", p: "sv.6.p", meta: "sv.6.m", mi: "database" },
  ];

  return (
    <LangProvider>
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
                  <span className="k" style={{ display: "block" }}><T k={s.k} /></span>
                </span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---- in the field — WASA crews & vehicles at work ---- */}
      <section className="lsection" id="field" style={{ background: "var(--bg)" }}>
        <div className="container">
          <Reveal className="lsec-head">
            <span className="kicker"><T k="fd.kicker" /></span>
            <h2><T k="fd.h2" /></h2>
            <p><T k="fd.sub" /></p>
          </Reveal>
          <Reveal>
            <div className="field-grid">
              {field.map((f, i) => (
                <figure className={`fig ${f.cls}`} key={f.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.src} alt={f.cap} loading={i > 1 ? "lazy" : undefined} />
                  {i === 0 ? (
                    <span className="fig-live"><span className="p-dot" /><span className="num">{monthClosed}</span>&nbsp;<T k="fd.liveN" /></span>
                  ) : null}
                  <figcaption className={`cap ${i === 0 ? "fig-cap-wide" : ""}`}>
                    <Icon name={f.icon} /> <T k={f.cap} />
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- services ---- */}
      <section className="lsection" id="services" style={{ background: "var(--bg)", borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <Reveal className="lsec-head">
            <span className="kicker"><T k="sv.kicker" /></span>
            <h2><T k="sv.h2a" /> <span className="grad-text"><T k="sv.h2b" /></span></h2>
            <p><T k="sv.sub" /></p>
          </Reveal>
          <div className="svc-grid">
            {services.map((s) => (
              <Reveal className="svc" key={s.h}>
                <div>
                  <span className="ico"><Icon name={s.icon} /></span>
                  <h3><T k={s.h} /></h3>
                  <p><T k={s.p} /></p>
                  <span className="meta"><Icon name={s.mi} /> <T k={s.meta} /></span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- final CTA ---- */}
      <section className="lsection tight" style={{ background: "var(--bg)", paddingBottom: 96 }}>
        <div className="container">
          <Reveal>
            <div className="cta-final">
              <div>
                <h2><T k="cta.ha" /> <span className="grad-text"><T k="cta.hb" /></span></h2>
                <p><T k="cta.p" /></p>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link className="btn btn-primary btn-lg" href="/register"><T k="cta.b1" /></Link>
                <Link className="btn btn-ghost btn-lg" href="/signin"><T k="cta.b2" /></Link>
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
            <p className="tagline"><T k="ft.tag" /><br />
              <span style={{ fontSize: 11.5, color: "#8A99B0" }}><T k="ft.credit" /></span>
            </p>
          </div>
          <nav className="links" aria-label="Footer">
            <Link href="/register"><T k="ft.l1" /></Link>
            <Link href="/signin"><T k="ft.l2" /></Link>
            <Link href="/signin"><T k="ft.l3" /></Link>
            <a href="/#services"><T k="ft.l4" /></a>
          </nav>
          <div className="hl">
            <span className="hv num">13551</span>
            <span className="hk"><T k="ft.hl" /></span>
          </div>
        </div>
        <div className="bottom">
          <div className="container">
            <span><T k="ft.c1" /></span>
            <span><b><T k="ft.c2" /></b></span>
          </div>
        </div>
      </footer>
    </LangProvider>
  );
}
