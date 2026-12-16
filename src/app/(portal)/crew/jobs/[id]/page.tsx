import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { fmtDT, rel } from "@/lib/utils";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { SlaChip } from "@/components/ui/chips";
import { LinkButton } from "@/components/ui/button";
import { AdvanceJobButton } from "../../advance";
import { ResolveForm } from "./resolve-form";

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: { params: { id: string } }) {
  const session = await requireRole("crew");
  const job = await db.workOrder.findUnique({ where: { id: params.id }, include: { complaint: true } });
  if (!job || job.assignee !== session.id) notFound();
  const nearValves = await db.valve.findMany({ where: { town: job.town }, take: 3 });
  const complaint = job.complaint;
  const crewRow = await db.crew.findFirst({ where: { id: job.crew } });

  const flowIdx = job.status === "resolved" ? 3 : job.status === "on-site" ? 2 : job.status === "en-route" ? 1 : 0;
  const flow = ["Assigned", "En Route", "On Site", "Resolved"];
  const materials: string[] = job.materials ? JSON.parse(job.materials as string) : [];

  return (
    <>
      <PageHead
        title={job.title}
        ctx={<span><span className="id-mono">{job.id}</span> · complaint <span className="id-mono">{job.complaintId}</span> · {job.priority === 1 ? "P1 Critical" : job.priority === 2 ? "P2 High" : `P${job.priority}`}</span>}
        actions={<LinkButton href="/crew" variant="ghost" icon="arrow-left">Route</LinkButton>}
      />
      <div className="grid g2" style={{ maxWidth: 1060 }}>
        <Card>
          <CardHead title="Job progress" right={<SlaChip complaint={{ status: job.status === "resolved" ? "Resolved" : "In-Progress", slaDue: job.slaDue }} />} />
          <div className="card-body">
            <div className="tracker">
              {flow.map((s, i) => (
                <div key={s} className={`tstep ${flowIdx > i ? "done" : flowIdx === i ? "cur" : ""}`}>
                  <div className="bubble">{i + 1}</div><div className="tl">{s}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {job.status === "resolved" ? (
                <span className="chip chip-resolved"><span className="dot" />Resolved {rel(job.resolvedAt ?? job.slaDue)}</span>
              ) : (
                <AdvanceJobButton workOrderId={job.id} status={job.status} />
              )}
            </div>
            <div className="kv" style={{ marginTop: 18 }}>
              <div className="k">Complaint</div><div className="v">{complaint.desc}</div>
              <div className="k">Citizen</div><div className="v">{complaint.citizenName} · <span className="id-mono">{complaint.consumerNo}</span></div>
              <div className="k">Location</div><div className="v">{job.address}</div>
              <div className="k">Town</div><div className="v">{job.town} Town</div>
              <div className="k">Reported</div><div className="v">{fmtDT(job.createdAt)} ({rel(job.createdAt)})</div>
              {crewRow ? (<><div className="k">Crew</div><div className="v"><span className="id-mono">{crewRow.id}</span> · van {crewRow.van}</div></>) : null}
              {complaint.notes ? (<><div className="k">Office note</div><div className="v">{complaint.notes}</div></>) : null}
              {materials.length ? (<><div className="k">Materials logged</div><div className="v">{materials.join(" · ")}</div></>) : null}
            </div>
          </div>
        </Card>
        <div>
          {job.status !== "resolved" ? (
            <Card className="!mb-[18px]">
              <CardHead title={job.status === "on-site" ? "Resolution — required fields" : "Resolution form unlocks on site"} />
              <ResolveForm workOrderId={job.id} unlocked={job.status === "on-site"} />
            </Card>
          ) : null}
          <Card>
            <CardHead title="Nearby assets" right={<span className="chip chip-neutral">{job.town}</span>} />
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Asset</th><th>Type</th><th>Street</th><th>Status</th></tr></thead>
                <tbody>
                  {nearValves.map((v) => (
                    <tr key={v.id}>
                      <td><span className="id-mono">{v.id}</span></td>
                      <td>{v.type} {v.size}</td>
                      <td>{v.street}</td>
                      <td><span className={`chip ${v.status === "Operational" ? "chip-resolved" : "chip-breach"}`}><span className="dot" />{v.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="!mt-[18px]">
            <CardHead title="Evidence trail" />
            <div className="card-body" style={{ fontSize: 12.5, color: "var(--muted)", display: "flex", gap: 16, alignItems: "center" }}>
              <span className="sla ok"><Icon name="camera" /> photo required on resolution</span>
              <span>Materials & remarks attach to the complaint record for the SDO&apos;s review.</span>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
