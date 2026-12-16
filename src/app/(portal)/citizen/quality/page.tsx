import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtDate, rel } from "@/lib/utils";
import { PageHead, Card, CardHead, Empty } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

export const dynamic = "force-dynamic";

const STD: Record<string, string> = {
  tds: "≤ 500 mg/L (PS: 200 tasty)", ph: "6.5 – 8.5", cl: "0.2 – 0.5 mg/L", turb: "< 5 NTU", ecoli: "Absent",
};

export default async function QualityPage() {
  const session = await requireRole("citizen");
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return null;

  const [local, plants] = await Promise.all([
    db.waterTest.findMany({ where: { town: cz.town }, orderBy: { sampledAt: "desc" } }),
    db.plant.findMany({ where: { town: cz.town } }),
  ]);
  const latest = local[0];

  const verdict = (ok: boolean) =>
    ok
      ? <span className="chip chip-resolved"><span className="dot" />Within standard</span>
      : <span className="chip chip-breach"><span className="dot" />Fails standard</span>;

  return (
    <>
      <PageHead title="Water Quality" ctx="Laboratory results for your town — tested against Pakistan drinking-water standards." />
      <div className="grid g-32">
        <Card>
          <CardHead
            title={latest ? `Latest result — ${latest.locality}` : "Latest result"}
            right={latest ? <span className={`chip ${latest.result === "Pass" ? "chip-resolved" : "chip-breach"}`}>{latest.result} · {fmtDate(latest.sampledAt)}</span> : null}
          />
          {latest ? (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Parameter</th><th className="num">Measured</th><th>Verdict</th></tr></thead>
                <tbody>
                  <tr>
                    <td><div className="cell-main">TDS — total dissolved solids</div><div className="cell-sub">{STD.tds}</div></td>
                    <td className="num"><b style={{ color: latest.tds <= 500 ? "var(--green-2)" : "var(--danger)" }}>{latest.tds} mg/L</b></td>
                    <td>{verdict(latest.tds <= 500)}</td>
                  </tr>
                  <tr>
                    <td><div className="cell-main">pH</div><div className="cell-sub">{STD.ph}</div></td>
                    <td className="num"><b style={{ color: latest.ph >= 6.5 && latest.ph <= 8.5 ? "var(--green-2)" : "var(--danger)" }}>{latest.ph}</b></td>
                    <td>{verdict(latest.ph >= 6.5 && latest.ph <= 8.5)}</td>
                  </tr>
                  <tr>
                    <td><div className="cell-main">Residual chlorine</div><div className="cell-sub">{STD.cl}</div></td>
                    <td className="num"><b style={{ color: latest.cl >= 0.1 ? "var(--green-2)" : "var(--danger)" }}>{latest.cl} mg/L</b></td>
                    <td>{verdict(latest.cl >= 0.1)}</td>
                  </tr>
                  <tr>
                    <td><div className="cell-main">Turbidity</div><div className="cell-sub">{STD.turb}</div></td>
                    <td className="num"><b style={{ color: latest.turb < 5 ? "var(--green-2)" : "var(--danger)" }}>{latest.turb} NTU</b></td>
                    <td>{verdict(latest.turb < 5)}</td>
                  </tr>
                  <tr>
                    <td><div className="cell-main">E. coli</div><div className="cell-sub">{STD.ecoli}</div></td>
                    <td className="num"><b style={{ color: latest.ecoli ? "var(--danger)" : "var(--green-2)" }}>{latest.ecoli ? "Detected" : "Absent"}</b></td>
                    <td>{verdict(!latest.ecoli)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <Empty icon="flask-conical" title="No test published yet" body="Your locality's next sample is scheduled this week." />
          )}
        </Card>
        <div>
          <Card>
            <CardHead title={`Recent tests — ${cz.town} Town`} />
            <div className="card-body" style={{ paddingTop: 6 }}>
              {local.slice(0, 6).map((t) => (
                <div className="notice-item" key={t.id}>
                  <span className="nico" style={{ background: t.result === "Pass" ? "var(--green-bg)" : "var(--danger-bg)", color: t.result === "Pass" ? "var(--green-2)" : "var(--danger)" }}>
                    <Icon name={t.result === "Pass" ? "check-circle-2" : "alert-triangle"} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <h4>{t.plantId} · {t.locality} — {t.result}</h4>
                    <p>{t.param && t.result === "Fail" ? `Failed: ${t.param}` : "All parameters within standard"} · sample <span className="id-mono">{t.id}</span></p>
                  </div>
                  <span className="when">{rel(t.sampledAt)}</span>
                </div>
              ))}
              {!local.length ? <Empty icon="flask-conical" title="No tests yet" body="Sampling resumes after the maintenance window." /> : null}
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Filtration plants near you" />
            <div className="card-body" style={{ paddingTop: 6 }}>
              {plants.map((p) => (
                <div className="notice-item" key={p.id}>
                  <span className="nico" style={{ background: "var(--sky-bg)", color: "var(--blue)" }}><Icon name="map-pin" /></span>
                  <div style={{ flex: 1 }}>
                    <h4>{p.id} — {p.locality}</h4>
                    <p>{p.capacity} · {p.status} · last test {rel(p.lastTest)}</p>
                  </div>
                </div>
              ))}
              {!plants.length ? <Empty icon="map-pin" title="No plants listed" body="Nearest plant is under the neighbouring town's log." /> : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
