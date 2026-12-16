import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel } from "@/lib/utils";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Chip } from "@/components/ui/chips";
import { Icon } from "@/components/ui/icon";

export const dynamic = "force-dynamic";

/* deterministic per-town rainfall for the 24h window (mm), stable across renders */
function rainfallFor(town: string): number {
  let h = 0;
  for (let i = 0; i < town.length; i++) h = (h * 31 + town.charCodeAt(i)) | 0;
  return Math.abs(h) % 61;
}

const HOTSPOTS = [
  { area: "Charing Cross underpass", town: "Data Ganj Bakhsh", risk: "High", lastFlood: "Aug 2026", pump: "DP-0001" },
  { area: "Misri Shah low quarter", town: "Data Ganj Bakhsh", risk: "High", lastFlood: "Sep 2026", pump: "DP-0003" },
  { area: "Shalimar colony drains", town: "Shalimar", risk: "Medium", lastFlood: "Aug 2026", pump: "DP-0005" },
  { area: "Badami Bagh", town: "Ravi", risk: "High", lastFlood: "Sep 2026", pump: "DP-0007" },
  { area: "Kot Lakhpat industrial drain", town: "Nishtar", risk: "Medium", lastFlood: "Jul 2026", pump: "DP-0010" },
  { area: "Chungi Amar Sidhu", town: "Aziz Bhatti", risk: "Medium", lastFlood: "Aug 2026", pump: "DP-0012" },
];

const DESILTING: Record<string, { target: number; done: number }> = {
  "Data Ganj Bakhsh": { target: 14, done: 0.72 }, Ravi: { target: 22, done: 0.58 },
  Shalimar: { target: 12, done: 0.81 }, Wagha: { target: 9, done: 0.35 },
  "Aziz Bhatti": { target: 11, done: 0.64 }, Gulberg: { target: 8, done: 0.92 },
  "Allama Iqbal": { target: 13, done: 0.7 }, Samanabad: { target: 10, done: 0.77 },
  Cantonment: { target: 15, done: 0.49 }, "Model Town": { target: 12, done: 0.85 },
  Nishtar: { target: 16, done: 0.41 },
};

export default async function FloodPage() {
  await requireRole("admin");
  const towns = [...new Set(Object.keys(DESILTING))];
  const rainfall = towns
    .map((t) => ({ town: t, mm24: rainfallFor(t), forecast: rainfallFor(t) > 45 ? "65–80mm expected" : rainfallFor(t) > 25 ? "35–50mm expected" : rainfallFor(t) > 10 ? "10–20mm expected" : "Trace" }))
    .sort((a, b) => b.mm24 - a.mm24);
  const maxRain = Math.max(...rainfall.map((r) => r.mm24), 10);
  const pumps = await db.floodPump.findMany({ orderBy: { id: "asc" } });
  const heavy = rainfall.some((r) => r.mm24 > 50);

  return (
    <>
      <PageHead
        title="Flood Control Room"
        ctx="Rainfall monitor, drainage pumps and de-silting progress — updated with the PM D Met advisory."
      />
      <div className="grid g-23" style={{ marginBottom: 18 }}>
        <Card>
          <CardHead
            title="Rainfall — last 24h by town"
            sub="live gauge · PM D Met advisory attached"
            right={<Chip kind={heavy ? "breach" : "warn"}>{heavy ? "Heavy rain alert" : "Advisory active"}</Chip>}
          />
          <div className="card-body">
            {rainfall.map((r) => (
              <div key={r.town} style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 0" }}>
                <div style={{ width: 130, fontSize: 13, fontWeight: 600 }}>{r.town}</div>
                <div className="progressbar" style={{ flex: 1 }}>
                  <i style={{ width: `${Math.min(100, (r.mm24 / maxRain) * 100)}%`, background: r.mm24 > 50 ? "var(--danger)" : r.mm24 > 25 ? "var(--warn)" : "var(--sky)" }} />
                </div>
                <div className="num" style={{ width: 64, textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                  {r.mm24}<span style={{ fontSize: 10, color: "var(--muted)" }}> mm</span>
                </div>
                <div style={{ width: 130, fontSize: 11.5, color: "var(--muted)" }}>{r.forecast}</div>
              </div>
            ))}
          </div>
        </Card>
        <div>
          <Card>
            <CardHead title="Low-lying hotspots" />
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Area</th><th>Risk</th><th>Pump</th><th>Last flooded</th></tr></thead>
                <tbody>
                  {HOTSPOTS.map((h) => (
                    <tr key={h.area}>
                      <td>{h.area}<div className="cell-sub">{h.town}</div></td>
                      <td><span className={`chip ${h.risk === "High" ? "chip-breach" : "chip-warn"}`}>{h.risk}</span></td>
                      <td><span className="id-mono">{h.pump}</span></td>
                      <td>{h.lastFlood}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Drainage pumps" right={<span className="chip chip-neutral num">{pumps.filter((p) => p.status === "Deployed").length} deployed</span>} />
            <div className="card-body" style={{ paddingTop: 6, maxHeight: 220, overflow: "auto" }}>
              {pumps.slice(0, 8).map((p) => (
                <div className="notice-item" key={p.id}>
                  <span className="nico" style={{ background: p.status === "Deployed" ? "var(--orange-bg)" : "var(--green-bg)", color: p.status === "Deployed" ? "#C05A17" : "var(--green-2)" }}>
                    <Icon name="zap" />
                  </span>
                  <div style={{ flex: 1 }}>
                    <h4><span className="id-mono">{p.id}</span> — {p.site}</h4>
                    <p>{p.status} · fuel {p.fuel}% · last run {rel(p.lastRun)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <Card>
        <CardHead title="De-silting progress — monsoon campaign" right={<span className="chip chip-navy">week 51</span>} />
        <div className="card-body">
          <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
            {towns.map((t) => {
              const d = DESILTING[t];
              return (
                <div key={t} style={{ border: "1px solid var(--line)", borderRadius: 9, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 7 }}>
                    <b>{t}</b>
                    <span className="num" style={{ fontFamily: "var(--font-mono)" }}>{Math.round(d.done * 100)}%</span>
                  </div>
                  <div className="progressbar"><i style={{ width: `${Math.round(d.done * 100)}%` }} /></div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
                    {Math.round(d.target * d.done)} of {d.target} km cleared
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </>
  );
}
