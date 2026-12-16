import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { CATEGORY_SLA } from "@/lib/utils";
import { PageHead } from "@/components/ui/card";
import { TriageBoard } from "./triage";

export const dynamic = "force-dynamic";

export default async function TriagePage({ searchParams }: { searchParams: { q?: string; town?: string } }) {
  await requireRole("admin");
  const rows = await db.complaint.findMany({
    where: { status: { in: ["Open", "Assigned", "In-Progress"] } },
    orderBy: { createdAt: "desc" },
  });
  const crews = await db.crew.findMany();
  const employees = await db.employee.findMany();
  const openCount = rows.length;

  return (
    <>
      <PageHead
        title="Complaint Triage Queue"
        ctx="Assign, reassign and escalate open complaints — SLA clocks run live."
      />
      <TriageBoard
        rows={rows.map((c) => ({
          id: c.id, category: c.category, desc: c.desc, status: c.status, severity: c.severity,
          town: c.town, locality: c.locality, address: c.address, consumerNo: c.consumerNo,
          citizenName: c.citizenName, createdAtISO: c.createdAt.toISOString(), slaDueISO: c.slaDue.toISOString(),
          crew: c.crew, assignedTo: c.assignedTo, notes: c.notes, autoRaised: c.autoRaised,
          resolvedAtISO: c.resolvedAt?.toISOString() ?? null, breach: c.breach,
          slaHours: CATEGORY_SLA[c.category] ?? 24,
        }))}
        crews={crews.map((c) => ({ id: c.id, zone: c.zone, van: c.van }))}
        employees={Object.fromEntries(employees.map((e) => [e.id, e.name]))}
        initialTown={searchParams.town ?? "all"}
        initialQ={searchParams.q ?? ""}
        openCount={openCount}
      />
    </>
  );
}
