import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { TOWNS } from "@/lib/utils";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Donut } from "@/components/charts";
import { ReportsExporter } from "./exporter";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  await requireRole("admin");
  const complaints = await db.complaint.findMany();

  const townRows = TOWNS.map((t) => {
    const cs = complaints.filter((c) => c.town === t);
    const resolved = cs.filter((c) => ["Resolved", "Closed"].includes(c.status)).length;
    const breaches = cs.filter((c) => c.breach).length;
    return { town: t, total: cs.length, resolved, breaches, rate: cs.length ? Math.round((resolved / cs.length) * 100) : 0 };
  });
  const totals = townRows.reduce((acc, r) => ({ total: acc.total + r.total, resolved: acc.resolved + r.resolved, breaches: acc.breaches + r.breaches }), { total: 0, resolved: 0, breaches: 0 });

  const catCounts = ["No Water", "Low Pressure", "Contaminated Water", "Sewerage Overflow", "Broken Pipeline", "Drainage Block", "Meter Issue"].map((cat) => ({ cat, n: complaints.filter((c) => c.category === cat).length }));

  return (
    <>
      <PageHead title="Operational Analytics" ctx="Town-level performance with CSV export for the monthly performance review." />
      <Card>
        <CardHead
          title="Complaints by town — 90 days"
          sub="total · resolved · SLA breaches"
          right={<ReportsExporter townRows={townRows} />}
        />
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Town</th><th className="num">Total</th><th className="num">Resolved</th><th className="num">Breaches</th><th className="num">Resolution rate</th></tr></thead>
            <tbody>
              {townRows.map((r) => (
                <tr key={r.town}>
                  <td>{r.town}</td>
                  <td className="num">{r.total}</td>
                  <td className="num">{r.resolved}</td>
                  <td className="num" style={{ color: r.breaches ? "var(--danger)" : "inherit" }}>{r.breaches}</td>
                  <td className="num"><b>{r.rate}%</b></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td><b>All towns</b></td>
                <td className="num">{totals.total}</td>
                <td className="num">{totals.resolved}</td>
                <td className="num">{totals.breaches}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
      <div className="grid g2" style={{ marginTop: 18 }}>
        <Card>
          <CardHead title="Category mix" />
          <div className="card-body"><Donut counts={catCounts} /></div>
        </Card>
        <Card>
          <CardHead title="Download centre" />
          <div className="card-body">
            {["Complaint register (90 days)", "Billing & collection summary", "Water quality register", "Fleet trip log"].map((n) => (
              <div className="notice-item" key={n}>
                <span className="nico" style={{ background: "var(--blue-bg)", color: "var(--blue)" }}><Icon name="file-down" /></span>
                <div style={{ flex: 1 }}>
                  <h4>{n}</h4>
                  <p>CSV · generated from the live dataset</p>
                </div>
                <span className="when">
                  <ReportsExporter inline townRows={townRows} label={n} />
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
