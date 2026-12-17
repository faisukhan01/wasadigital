import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel, fmtTime } from "@/lib/utils";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Kpi } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { SlaChip } from "@/components/ui/chips";
import { LinkButton } from "@/components/ui/button";
import { T } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const PRIORITY_LABEL = ["P1 Critical", "P2 High", "P3 Medium", "P4 Low"];
const JOB_STATUS_LABEL: Record<string, string> = { assigned: "Assigned", "en-route": "En Route", "on-site": "On Site", resolved: "Resolved" };

export default async function CrewHome() {
  const session = await requireRole("crew");
  const [jobs, employee] = await Promise.all([
    db.workOrder.findMany({ where: { assignee: session.id }, orderBy: [{ priority: "asc" }, { slaDue: "asc" }] }),
    db.employee.findUnique({ where: { id: session.id } }),
  ]);
  const open = jobs.filter((j) => j.status !== "resolved");
  const resolvedToday = jobs.filter((j) => j.status === "resolved" && j.resolvedAt && j.resolvedAt.getTime() > new Date().setHours(0, 0, 0, 0));
  const nextSla = open[0];
  const crewRow = await db.crew.findFirst({ where: { members: { contains: session.id } } });

  return (
    <>
      <PageHead
        title={<T k="cr.title" />}
        ctx={`Crew ${crewRow?.id ?? "CR-01"} · van ${crewRow?.van ?? "LEB-3382"} · ${open.length} open work orders · duty 08:00–16:00`}
        actions={<LinkButton href="/crew" variant="ghost" icon="navigation">Optimise route</LinkButton>}
      />

      <div className="kpi-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Kpi label={<T k="cr.kpi.open" />} icon="wrench" value={open.length} delta={`${open.filter((j) => j.priority <= 2).length} Critical/High`} direction="down" accent="var(--orange)" />
        <Kpi label={<T k="cr.kpi.resolved" />} icon="check-circle-2" value={resolvedToday.length} delta={resolvedToday.length ? "avg 2h 40m" : "shift starting"} direction="up" accent="var(--green)" />
        <Kpi label={<T k="cr.kpi.nextSla" />} icon="timer" value={<span style={{ fontSize: 18 }}>{nextSla ? rel(nextSla.slaDue) : "—"}</span>} delta={nextSla?.id ?? "—"} direction="flat" accent="var(--blue)" />
        <Kpi label={<T k="cr.kpi.materials" />} icon="package" value={4} delta={'PVC 2" ×4'} direction="flat" accent="var(--sky)" />
      </div>

      <div className="grid g-23">
        <Card>
          <CardHead title={<T k="cr.route" />} right={<span className="chip chip-neutral num">{jobs.length} today</span>} />
          <div>
            {jobs.map((j) => {
              const cls = j.status === "resolved" ? "chip-resolved" : j.status === "on-site" ? "chip-progress" : j.status === "en-route" ? "chip-assigned" : "chip-open";
              return (
                <Link href={`/crew/jobs/${j.id}`} key={j.id} className="notice-item" style={{ cursor: "pointer", alignItems: "center", display: "flex" }}>
                  <span className="nico" style={{ background: j.priority <= 2 ? "var(--danger-bg)" : "var(--sky-bg)", color: j.priority <= 2 ? "var(--danger)" : "var(--blue)" }}>
                    <Icon name="wrench" />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4>{j.title}</h4>
                    <p><span className="id-mono">{j.id}</span> · {j.address} · SLA {rel(j.slaDue)}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className={`chip ${cls}`}><span className="dot" />{JOB_STATUS_LABEL[j.status]}</span>
                    <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 5 }}>{PRIORITY_LABEL[j.priority - 1]}</div>
                  </div>
                </Link>
              );
            })}
            {!jobs.length && <div className="empty"><div className="eico"><Icon name="check-circle-2" /></div><h3>Route clear</h3><p>No work orders assigned for this shift yet.</p></div>}
          </div>
        </Card>
        <div>
          <Card>
            <CardHead title="Map strip — job pins" />
            <div style={{ padding: 14 }}>
              <svg viewBox="0 0 320 150" style={{ width: "100%", height: "auto", background: "#EAF1F8", borderRadius: 9, border: "1px solid var(--line)" }}>
                <path d="M0 40 Q80 20 160 40 T320 34" stroke="#C7D7E8" strokeWidth="14" fill="none" />
                <path d="M40 0 Q60 70 30 150" stroke="#C7D7E8" strokeWidth="10" fill="none" />
                <path d="M210 0 Q230 80 190 150" stroke="#C7D7E8" strokeWidth="12" fill="none" />
                <text x="12" y="142" fontSize="9" fill="#5A6B80">Gulberg · Cantt sector</text>
                {open.slice(0, 5).map((j, i) => {
                  const x = 60 + i * 44, y = 45 + ((i * 37) % 70);
                  const col = j.priority <= 2 ? "#D64545" : "#0066CC";
                  return (
                    <g key={j.id}>
                      <circle cx={x} cy={y} r="9" fill={col} opacity=".18" />
                      <circle cx={x} cy={y} r="4.5" fill={col} />
                      <text x={x} y={y - 12} fontSize="8" textAnchor="middle" fill="#0B1F33" fontFamily="var(--font-mono)">{j.id.replace("WO-", "")}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Duty note" />
            <div className="card-body" style={{ fontSize: 13, color: "var(--muted)" }}>
              Valve <b className="id-mono">VL-0031</b> (Main Boulevard) shut <b>08:00–16:00</b> for replacement — pressure complaints from Gulberg II are expected; refer to notice N-02 instead of opening new orders.
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Shift clock" />
            <div className="card-body" style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <span className="sla ok"><Icon name="clock" /> on duty since 08:00</span>
              <span className="sla" style={{ color: "var(--muted)" }}>shift ends 16:00 · {fmtTime(new Date(Date.now() + 4 * 3600e3))} handover</span>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
