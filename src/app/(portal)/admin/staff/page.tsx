import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead, Card, CardHead } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  await requireRole("admin");
  const [crews, employees, workOrders] = await Promise.all([
    db.crew.findMany(),
    db.employee.findMany({ orderBy: { id: "asc" } }),
    db.workOrder.findMany({ where: { status: { in: ["assigned", "en-route", "on-site"] } } }),
  ]);
  const names = Object.fromEntries(employees.map((e) => [e.id, e.name]));

  return (
    <>
      <PageHead title="Staff & Crews" ctx="Formations by town, duty rosters and performance — jobs completed, average time, citizen rating." />
      <div className="grid g-32">
        <Card>
          <CardHead title="Crews" right={<span className="chip chip-neutral num">{crews.length} field crews</span>} />
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Crew</th><th>Zone</th><th>Van</th><th className="num">Active jobs</th><th>Foreman</th></tr></thead>
              <tbody>
                {crews.map((c) => {
                  const members = JSON.parse(c.members) as string[];
                  const active = workOrders.filter((w) => w.crew === c.id).length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <span className="cell-main id-mono">{c.id}</span>
                        <div className="cell-sub">{members.length} members · {members.map((m) => m).join(", ")}</div>
                      </td>
                      <td>{c.zone}</td>
                      <td className="num">{c.van}</td>
                      <td className="num">{active}</td>
                      <td>{names[c.foremanId] ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHead title="Duty roster — today" />
          <div className="card-body" style={{ paddingTop: 6 }}>
            {employees.slice(0, 9).map((e) => (
              <div className="notice-item" key={e.id}>
                <span className="avatar sm" style={{ background: e.designation === "SDO" ? "var(--navy)" : e.designation === "Lab Analyst" ? "var(--green)" : "var(--blue)" }}>
                  {e.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                </span>
                <div style={{ flex: 1 }}>
                  <h4>{e.name} <span className="id-mono" style={{ fontSize: 11 }}>{e.id}</span></h4>
                  <p>{e.designation} · {e.zone}</p>
                </div>
                <span className="when">{e.designation === "SDO" ? "08:00–16:00" : e.designation === "Meter Reader" ? "08:00–13:00" : "14:00–22:00"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
