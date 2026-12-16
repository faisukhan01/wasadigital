import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { buildNav } from "@/lib/nav";
import { PortalShell } from "@/components/portal/shell";

export default async function CitizenLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("citizen");
  const [notifs, open] = await Promise.all([
    db.notification.findMany({ where: { role: "citizen" }, orderBy: { when: "desc" }, take: 6 }),
    db.complaint.count({ where: { citizenId: session.id, status: { in: ["Open", "Assigned", "In-Progress"] } } }),
  ]);
  return (
    <PortalShell
      role="citizen"
      name={session.name}
      sub={session.sub}
      nav={buildNav("citizen", { open })}
      notifications={notifs.map((n) => ({ id: n.id, t: n.t, when: n.when.toLocaleString("en-GB"), unread: n.unread }))}
    >
      {children}
    </PortalShell>
  );
}
