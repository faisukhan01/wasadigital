import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { rel } from "@/lib/utils";
import { PageHead, Card, CardHead } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { NoticeComposer } from "./notice-composer";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  await requireRole("admin");
  const notices = await db.notice.findMany({ orderBy: { when: "desc" } });

  return (
    <>
      <PageHead
        title="Notice Board"
        ctx="Compose a notice and publish it to the citizen portal of the affected town(s)."
        actions={<NoticeComposer />}
      />
      <Card>
        <CardHead title="Published notices" right={<span className="chip chip-neutral num">{notices.length} live</span>} />
        <div className="card-body" style={{ paddingTop: 4 }}>
          {notices.map((n) => (
            <div className="notice-item" key={n.id}>
              <span className="nico" style={{ background: n.severity === "danger" ? "var(--danger-bg)" : n.severity === "warn" ? "var(--warn-bg)" : "var(--sky-bg)", color: n.severity === "danger" ? "var(--danger)" : n.severity === "warn" ? "#9A6A14" : "var(--blue)" }}>
                <Icon name={n.severity === "danger" ? "alert-triangle" : n.severity === "warn" ? "clock-8" : "megaphone"} />
              </span>
              <div style={{ flex: 1 }}>
                <h4>{n.title}</h4>
                <p>{n.body}</p>
              </div>
              <span className="when">{rel(n.when)}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
