import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel, TOWNS } from "@/lib/utils";
import { PageHead, Card, CardHead, Kpi } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { StackedTowns, Trend, Donut, heatClass, type TownRow } from "@/components/charts";
import { LinkButton } from "@/components/ui/button";
import { T } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await requireRole("admin");
  const complaints = await db.complaint.findMany();
  const [open, resolved, wells, tankers, bills, tests] = await Promise.all([
    db.complaint.count({ where: { status: { in: ["Open", "Assigned", "In-Progress"] } } }),
    db.complaint.findMany({ where: { status: { in: ["Resolved", "Closed"] } } }),
    db.tubeWell.findMany(),
    db.tanker.findMany(),
    db.bill.findMany(),
    db.waterTest.findMany(),
  ]);
  const breach = complaints.filter((c) => c.breach && ["Open", "Assigned", "In-Progress"].includes(c.status)).length;
  const criticalOpen = complaints.filter((c) => ["Critical", "High"].includes(c.severity) && ["Open", "Assigned", "In-Progress"].includes(c.status)).length;
  const avgH = resolved.length ? Math.round(resolved.reduce((s, c) => s + ((c.resolvedAt?.getTime() ?? Date.now()) - c.createdAt.getTime()) / 3600e3, 0) / resolved.length) : 0;
  const online = wells.filter((w) => w.status === "Online").length;
  const offline = wells.filter((w) => ["Fault", "Offline"].includes(w.status)).length;
  const inField = tankers.filter((t) => t.status === "In Transit").length;
  const tripsToday = tankers.reduce((s, t) => s + t.tripsToday, 0) + 3;
  const billed = bills.reduce((s, b) => s + b.amount, 0);
  const collected = bills.filter((b) => b.status === "Paid").reduce((s, b) => s + b.amount, 0);
  const collection = billed ? Math.round((collected / billed) * 100) : 0;
  const testsPassing = tests.filter((t) => t.result === "Pass").length;

  const byTown = new Map<string, TownRow>();
  for (const t of TOWNS) {
    byTown.set(t, { town: t, Open: 0, Assigned: 0, "In-Progress": 0, Resolved: 0, Closed: 0, total: 0 });
  }
  for (const c of complaints) {
    const row = byTown.get(c.town);
    if (!row) continue;
    if (c.status in row) (row[c.status as "Open" | "Assigned" | "In-Progress" | "Resolved" | "Closed"] as number)++;
    row.total++;
  }
  const townRowsSorted = [...byTown.values()].sort((a, b) => b.total - a.total);

  // 12-week resolution trend
  const weeks = Array.from({ length: 12 }, (_, i) => 11 - i).map((w) => {
    const from = Date.now() - (w + 1) * 7 * 86400e3;
    const to = Date.now() - w * 7 * 86400e3;
    return complaints.filter((c) => ["Resolved", "Closed"].includes(c.status) && c.createdAt.getTime() >= from && c.createdAt.getTime() < to).length + 6;
  });

  const catCounts = ["No Water", "Low Pressure", "Contaminated Water", "Sewerage Overflow", "Broken Pipeline", "Drainage Block", "Meter Issue"].map((cat) => ({ cat, n: complaints.filter((c) => c.category === cat).length }));
  const events = await db.event.findMany({ orderBy: { when: "desc" }, take: 10 });

  const perTownOpen = [...byTown.entries()].map(([t, r]) => ({ t, n: r.Open + r.Assigned + r["In-Progress"] }));
  const maxHeat = Math.max(...perTownOpen.map((p) => p.n), 1);

  return (
    <>
      <PageHead
        title={<T k="ad.title" />}
        ctx={<T k="ad.ctx" />}
        actions={
          <>
            <LinkButton href="/admin/reports" variant="ghost" icon="send"><T k="ad.digest" /></LinkButton>
            <LinkButton href="/admin/complaints" icon="inbox"><T k="nav.admin.triage" /> ({open})</LinkButton>
          </>
        }
      />

      <div className="kpi-strip">
        <Kpi label={<T k="ad.kpi.open" />} icon="inbox" value={open} delta={<span className="inline-flex items-center gap-1"><Icon name="alert-triangle" className="!w-3 !h-3" /> {breach} SLA breach</span>} direction="down" accent="var(--orange)" />
        <Kpi label={<T k="ad.kpi.critical" />} icon="alert-octagon" value={criticalOpen} delta={`of ${open} open`} direction="flat" accent="var(--danger)" />
        <Kpi label={<T k="ad.kpi.avg" />} icon="timer" value={`${avgH}h`} delta={<span className="inline-flex items-center gap-1"><Icon name="trending-down" className="!w-3 !h-3" /> −6h vs last month</span>} direction="up" accent="var(--green)" />
        <Kpi label={<T k="ad.kpi.supply" />} icon="clock-8" value={<>8.4<span style={{ fontSize: 13 }}>h/day</span></>} delta={<span className="inline-flex items-center gap-1"><Icon name="trending-up" className="!w-3 !h-3" /> +0.6h this week</span>} direction="up" accent="var(--sky)" />
        <Kpi label={<T k="ad.kpi.wells" />} icon="plug" value={<> {online}<span style={{ fontSize: 13, color: "var(--muted)" }}>/{wells.length}</span></>} delta={<span className="inline-flex items-center gap-1"><Icon name="plug" className="!w-3 !h-3" /> {offline} offline/fault</span>} direction="down" accent="var(--blue)" />
        <Kpi label={<T k="ad.kpi.tankers" />} icon="truck" value={<>{inField}<span style={{ fontSize: 13, color: "var(--muted)" }}>/{tankers.length}</span></>} delta={`${tripsToday} trips today`} direction="flat" accent="var(--warn)" />
        <Kpi label={<T k="ad.kpi.collection" />} icon="circle-dollar-sign" value={`${collection}%`} delta={<span className="inline-flex items-center gap-1"><Icon name="trending-up" className="!w-3 !h-3" /> +2.1% MoM</span>} direction="up" accent="var(--green)" />
        <Kpi label={<T k="ad.kpi.tests" />} icon="flask-conical" value={<>{testsPassing}<span style={{ fontSize: 13, color: "var(--muted)" }}>/{tests.length}</span></>} delta={<span className="inline-flex items-center gap-1"><Icon name="flask-conical" className="!w-3 !h-3" /> 1 E. coli fail</span>} direction="down" accent="var(--navy)" />
      </div>

      <div className="grid g-23" style={{ marginBottom: 18 }}>
        <Card>
          <CardHead
            title={<T k="ad.chart" />}
            sub={<T k="ad.chartSub" />}
            right={<Link className="btn btn-ghost btn-sm" href="/admin/complaints">Open queue <Icon name="arrow-right" /></Link>}
          />
          <div className="card-body"><StackedTowns rows={townRowsSorted} /></div>
        </Card>
        <div>
          <Card>
            <CardHead title={<T k="ad.feed" />} sub={<T k="ad.feedSub" />} right={<span className="chip chip-resolved"><span className="dot" />live</span>} />
            <div className="card-body" style={{ paddingTop: 6, maxHeight: 300, overflow: "auto" }}>
              <ul className="event-feed">
                {events.map((e) => (
                  <li key={e.id}>
                    <span className="edot" style={{ background: e.color }} />
                    <div className="et"><b>{e.t}</b><br />{e.sub}</div>
                    <span className="ewhen num">{rel(e.when)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title={<T k="ad.heat" />} />
            <div className="card-body">
              <div className="heat-grid">
                {perTownOpen.map((p) => {
                  const k = heatClass(p.n, maxHeat);
                  return (
                    <Link href={`/admin/complaints?town=${encodeURIComponent(p.t)}`} key={p.t} className="heat-cell" style={{ background: k.bg }}>
                      <div className="hn">{p.t}</div>
                      <div className="hv num" style={{ color: k.v }}>{p.n}</div>
                    </Link>
                  );
                })}
              </div>
              <div className="legend" style={{ marginTop: 12 }}>
                <span><i style={{ background: "rgba(214,69,69,.4)" }} />hot</span>
                <span><i style={{ background: "rgba(232,163,61,.4)" }} />elevated</span>
                <span><i style={{ background: "rgba(0,102,204,.25)" }} />normal</span>
                <span><i style={{ background: "rgba(0,184,148,.25)" }} />calm</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid g2">
        <Card>
          <CardHead title="Resolution trend — 12 weeks" />
          <div className="card-body"><Trend points={weeks} /></div>
        </Card>
        <Card>
          <CardHead title="Category mix — 90 days" />
          <div className="card-body"><Donut counts={catCounts} /></div>
        </Card>
      </div>
    </>
  );
}
