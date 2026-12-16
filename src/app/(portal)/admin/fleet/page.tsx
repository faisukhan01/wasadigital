import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel } from "@/lib/utils";
import { PageHead, Card, CardHead, Kpi, Empty } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { FleetActions } from "./fleet-actions";

export const dynamic = "force-dynamic";

export default async function FleetPage() {
  await requireRole("admin");
  const [tankers, recentReqs] = await Promise.all([
    db.tanker.findMany(),
    db.tankerRequest.findMany({ where: { status: { in: ["In Transit", "Delivered"] } }, orderBy: { requestedAt: "desc" }, take: 6 }),
  ]);

  return (
    <>
      <PageHead
        title="Tanker Fleet"
        ctx="Fifteen vehicles, named drivers, live dispatch board."
        actions={<FleetActions available={tankers.filter((t) => t.status === "Available").map((t) => ({ id: t.id, reg: t.reg, capacity: t.capacity, driver: t.driver }))} localities={["Wapda Town", "Misri Shah", "Sanda", "Mustafa Town", "Green Town", "Township", "Iqbal Town", "Kahna Nau"]} />}
      />
      <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Kpi label="Available" value={tankers.filter((t) => t.status === "Available").length} delta="at depot" direction="flat" accent="var(--green)" />
        <Kpi label="In transit" value={tankers.filter((t) => t.status === "In Transit").length} delta="live" direction="flat" accent="var(--orange)" />
        <Kpi label="Maintenance" value={tankers.filter((t) => t.status === "Maintenance").length} delta="workshop" direction="flat" accent="var(--warn)" />
        <Kpi label="Trips today" value={tankers.reduce((s, t) => s + t.tripsToday, 0) + 3} delta={<span className="inline-flex items-center gap-1"><Icon name="trending-up" className="!w-3 !h-3" /> +2 vs yesterday</span>} direction="up" accent="var(--blue)" />
      </div>
      <Card>
        <CardHead title="Today's dispatch board" right={<span className="chip chip-resolved"><span className="dot" />live</span>} />
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Vehicle</th><th>Driver</th><th>Capacity</th><th>Status</th><th>Destination</th><th className="num">Fill</th><th className="num">Trips</th></tr></thead>
            <tbody>
              {tankers.map((t) => (
                <tr key={t.id}>
                  <td><span className="cell-main id-mono">{t.reg}</span><div className="cell-sub">{t.id}</div></td>
                  <td>{t.driver}<div className="cell-sub id-mono">{t.driverMob}</div></td>
                  <td>{t.capacity}</td>
                  <td>
                    <span className={`chip ${t.status === "Available" ? "chip-resolved" : t.status === "In Transit" ? "chip-progress" : "chip-warn"}`}>
                      <span className="dot" />{t.status}
                    </span>
                  </td>
                  <td>{t.dest ? <span className="id-mono">{t.dest}</span> : "—"}</td>
                  <td className="num">
                    <div className="progressbar" style={{ width: 90 }}>
                      <i style={{ width: `${t.fillPct}%`, background: t.fillPct < 30 ? "var(--orange)" : "var(--green)" }} />
                    </div>
                    <div className="cell-sub num">{t.fillPct}%</div>
                  </td>
                  <td className="num">{t.tripsToday}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card-body" style={{ borderTop: "1px solid var(--line)" }}>
          <h3 style={{ fontSize: 14, marginBottom: 10 }}>Trip log — today</h3>
          {recentReqs.map((r) => (
            <div className="notice-item" key={r.id}>
              <span className="nico" style={{ background: "var(--sky-bg)", color: "var(--blue)" }}><Icon name="route" /></span>
              <div style={{ flex: 1 }}>
                <h4>{r.id} · {r.locality} — {r.status}</h4>
                <p>{r.capacity} · requested by {r.citizenName} · {r.tankerReg ?? "pending"}</p>
              </div>
              <span className="when">{rel(r.requestedAt)}</span>
            </div>
          ))}
          {!recentReqs.length && <Empty icon="route" title="No trips yet" body="Dispatch the first vehicle when requests arrive." />}
        </div>
      </Card>
    </>
  );
}
