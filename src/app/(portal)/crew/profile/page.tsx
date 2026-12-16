import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead, Card, CardHead } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const ROSTER: [string, string, string][] = [
  ["Mon", "08:00–16:00", "Route · Gulberg III"],
  ["Tue", "08:00–16:00", "Route · Gulberg II"],
  ["Wed", "14:00–22:00", "Evening shift · Cantt"],
  ["Thu", "08:00–16:00", "Valve replacement · Main Boulevard"],
  ["Fri", "08:00–13:00", "Half day · readings route"],
  ["Sat", "—", "Off"],
  ["Sun", "—", "Off"],
];

export default async function CrewProfilePage() {
  const session = await requireRole("crew");
  const emp = await db.employee.findUnique({ where: { id: session.id } });
  if (!emp) return null;
  const crewRow = await db.crew.findFirst({ where: { members: { contains: session.id } } });
  const memberNames = await db.employee.findMany({ where: { id: { in: crewRow ? (JSON.parse(crewRow.members) as string[]) : [] } } });

  return (
    <>
      <PageHead title="Duty Profile" ctx={`${emp.name} · ${emp.designation} · ${crewRow?.id ?? "—"}`} />
      <div className="grid g2" style={{ maxWidth: 900 }}>
        <Card>
          <CardHead title="Crew & contact" />
          <div className="card-body">
            <div className="kv">
              <div className="k">Employee ID</div><div className="v id-mono">{emp.id}</div>
              <div className="k">Designation</div><div className="v">{emp.designation} (BPS-11)</div>
              <div className="k">Zone</div><div className="v">{emp.zone}</div>
              <div className="k">Mobile</div><div className="v id-mono">{emp.mobile}</div>
              <div className="k">Crew</div><div className="v">{crewRow?.id} · van {crewRow?.van} · foreman {memberNames.find((m) => m.id === crewRow?.foremanId)?.name ?? "—"}</div>
              <div className="k">Members</div><div className="v">{memberNames.map((m) => `${m.name} (${m.id})`).join(" · ")}</div>
            </div>
          </div>
        </Card>
        <Card>
          <CardHead title="Duty roster — this week" />
          <div className="card-body">
            {ROSTER.map(([d, h, t]) => (
              <div className="tariff-row" key={d}>
                <span className="tr-k"><b>{d}</b> · {t}</span>
                <span className="tr-v">{h}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
