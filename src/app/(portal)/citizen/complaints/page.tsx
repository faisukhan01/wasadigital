import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { CATEGORY_SLA } from "@/lib/utils";
import { PageHead, Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { ComplaintsTable } from "./table";

export const dynamic = "force-dynamic";

export default async function CitizenComplaintsPage() {
  const session = await requireRole("citizen");
  const rows = await db.complaint.findMany({
    where: { citizenId: session.id },
    orderBy: { createdAt: "desc" },
    include: { workOrder: true },
  });

  return (
    <>
      <PageHead
        title="My Complaints"
        ctx="Every complaint lodged against your consumer number, with its live SLA clock and crew notes."
        actions={<LinkButton href="/citizen/complaints/new" icon="file-plus-2">Lodge Complaint</LinkButton>}
      />
      <Card>
        <ComplaintsTable
          rows={rows.map((c) => ({
            id: c.id, category: c.category, desc: c.desc, status: c.status, severity: c.severity,
            locality: c.locality, town: c.town, address: c.address,
            consumerNo: c.consumerNo, citizenName: c.citizenName,
            createdAtISO: c.createdAt.toISOString(), slaDueISO: c.slaDue.toISOString(),
            resolvedAtISO: c.resolvedAt?.toISOString() ?? null,
            crew: c.crew, assignedTo: c.assignedTo, notes: c.notes, photo: c.photo,
            slaHours: CATEGORY_SLA[c.category] ?? 24,
            workOrderId: c.workOrder?.id ?? null,
          }))}
        />
      </Card>
    </>
  );
}
