import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { buildNav } from "@/lib/nav";
import { PortalShell } from "@/components/portal/shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("admin");
  const [notifs, open] = await Promise.all([
    db.notification.findMany({ where: { role: "admin" }, orderBy: { when: "desc" }, take: 6 }),
    db.complaint.count({ where: { status: { in: ["Open", "Assigned", "In-Progress"] } } }),
  ]);
  return (
    <PortalShell
      role="admin"
      name={session.name}
      sub={session.sub}
      nav={buildNav("admin", { open })}
      notifications={notifs.map((n) => ({ id: n.id, t: n.t, when: n.when.toLocaleString("en-GB"), unread: n.unread }))}
    >
      {children}
    </PortalShell>
  );
}
