import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel } from "@/lib/utils";
import { PageHead, Card, CardHead, Kpi } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { LabActions } from "./lab-actions";

export const dynamic = "force-dynamic";

export default async function QualityLabPage() {
  await requireRole("admin");
  const tests = await db.waterTest.findMany({ orderBy: { sampledAt: "desc" } });
  const fails = tests.filter((t) => t.result === "Fail");
  const passing = tests.filter((t) => t.result === "Pass").length;
  const plants = await db.plant.findMany();

  return (
    <>
      <PageHead
        title="Water Quality Lab"
        ctx="Sample intake → lab result entry → a failing sample auto-raises a complaint and alerts the locality."
        actions={<LabActions plants={plants.map((p) => ({ id: p.id, locality: p.locality }))} />}
      />
      <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Kpi label="Tests passing" value={passing} delta={<span className="inline-flex items-center gap-1"><Icon name="check-circle-2" className="!w-3 !h-3" /> of {tests.length} this month</span>} direction="up" accent="var(--green)" />
        <Kpi label="Failing samples" value={fails.length} delta={<span className="inline-flex items-center gap-1"><Icon name="alert-triangle" className="!w-3 !h-3" /> auto-complaint raised</span>} direction="down" accent="var(--danger)" />
        <Kpi label="Awaiting intake" value={6} delta="3 from FP-0014 resample" direction="flat" accent="var(--orange)" />
        <Kpi label="Analysts on duty" value={3} delta="central lab" direction="flat" accent="var(--blue)" />
      </div>
      <Card>
        <CardHead title="Sample register" sub="most recent first · fail rows highlighted" />
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Sample</th><th>Source</th><th className="num">TDS</th><th className="num">pH</th><th className="num">Cl²</th><th className="num">Turb</th><th>E. coli</th><th>Result</th><th>When</th></tr></thead>
            <tbody>
              {tests.slice(0, 14).map((t) => (
                <tr key={t.id} style={t.result === "Fail" ? { background: "var(--danger-bg)" } : undefined}>
                  <td><span className="id-mono">{t.id}</span></td>
                  <td><span className="id-mono">{t.plantId}</span><div className="cell-sub">{t.locality}</div></td>
                  <td className="num" style={t.tds > 450 ? { color: "var(--danger)", fontWeight: 700 } : undefined}>{t.tds}</td>
                  <td className="num">{t.ph}</td>
                  <td className="num">{t.cl}</td>
                  <td className="num">{t.turb}</td>
                  <td>{t.ecoli ? <span className="chip chip-breach">Detected</span> : <span className="chip chip-resolved">Absent</span>}</td>
                  <td>
                    <span className={`chip ${t.result === "Pass" ? "chip-resolved" : "chip-breach"}`}>{t.result}</span>
                    {t.result === "Fail" ? <div className="cell-sub">{t.param}</div> : null}
                  </td>
                  <td>{rel(t.sampledAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
