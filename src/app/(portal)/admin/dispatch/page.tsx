import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead, Card, CardHead, Empty } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { SlaChip } from "@/components/ui/chips";
import { AssignButton } from "./assign-button";

export const dynamic = "force-dynamic";

export default async function DispatchPage() {
  await requireRole("admin");
  const [unassigned, crews, tankers] = await Promise.all([
    db.complaint.findMany({ where: { status: "Open" }, orderBy: { createdAt: "asc" }, take: 8 }),
    db.crew.findMany(),
    db.tanker.findMany({ where: { status: "In Transit" } }),
    db.workOrder.findMany(),
  ]);
  const busyByCrew = new Map<string, number>();
  const wos = await db.workOrder.findMany({ where: { status: { not: "resolved" } } });
  for (const w of wos) busyByCrew.set(w.crew, (busyByCrew.get(w.crew) ?? 0) + 1);

  return (
    <>
      <PageHead
        title="Live Dispatch"
        ctx="Unassigned complaints on the left, crew availability on the right — assign and confirm in one action."
      />
      <div className="grid g2">
        <Card>
          <CardHead title="Unassigned queue" right={<span className="chip chip-open num">{unassigned.length} waiting</span>} />
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Complaint</th><th>Where</th><th>SLA</th><th></th></tr></thead>
              <tbody>
                {unassigned.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="cell-main id-mono">{c.id}</div>
                      <div className="cell-sub">{c.category}</div>
                    </td>
                    <td>{c.locality}<div className="cell-sub">{c.town}</div></td>
                    <td><SlaChip complaint={c} /></td>
                    <td><AssignButton id={c.id} crews={crews.map((cr) => ({ id: cr.id, zone: cr.zone, van: cr.van }))} /></td>
                  </tr>
                ))}
                {!unassigned.length && (
                  <tr><td colSpan={4}><Empty icon="check-circle-2" title="All dispatched" body="Every open complaint has a crew attached." /></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
        <div>
          <Card>
            <CardHead title="Crew availability" right={<span className="chip chip-resolved"><span className="dot" />live</span>} />
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Crew</th><th>Zone</th><th>Van</th><th>Status</th></tr></thead>
                <tbody>
                  {crews.map((c) => {
                    const busy = busyByCrew.get(c.id) ?? 0;
                    return (
                      <tr key={c.id}>
                        <td><span className="id-mono">{c.id}</span><div className="cell-sub">{(JSON.parse(c.members) as string[]).length} members</div></td>
                        <td>{c.zone}</td>
                        <td className="num">{c.van}</td>
                        <td>
                          {busy
                            ? <span className="chip chip-progress"><span className="dot" />{busy} active job{busy > 1 ? "s" : ""}</span>
                            : <span className="chip chip-resolved"><span className="dot" />Available</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Tankers in field" />
            <div className="card-body" style={{ paddingTop: 6 }}>
              {tankers.map((t) => (
                <div className="notice-item" key={t.id}>
                  <span className="nico" style={{ background: "var(--orange-bg)", color: "#C05A17" }}><Icon name="truck" /></span>
                  <div style={{ flex: 1 }}>
                    <h4>{t.reg} → {t.dest ?? "—"}</h4>
                    <p>{t.capacity} · driver {t.driver} · fill {t.fillPct}%</p>
                  </div>
                  <span className="when">trip {t.tripsToday} today</span>
                </div>
              ))}
              {!tankers.length && <Empty icon="truck" title="No tankers in field" body="All vehicles are back at the depot." />}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
