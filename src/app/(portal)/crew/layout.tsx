import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { buildNav } from "@/lib/nav";
import { PortalShell } from "@/components/portal/shell";

export default async function CrewLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("crew");
  const notifs = await db.notification.findMany({ where: { role: "crew" }, orderBy: { when: "desc" }, take: 6 });
  return (
    <PortalShell
      role="crew"
      name={session.name}
      sub={session.sub}
      nav={buildNav("crew")}
      notifications={notifs.map((n) => ({ id: n.id, t: n.t, when: n.when.toLocaleString("en-GB"), unread: n.unread }))}
    >
      {children}
    </PortalShell>
  );
}
