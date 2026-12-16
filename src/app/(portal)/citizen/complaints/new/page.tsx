import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { PageHead } from "@/components/ui/card";
import { LodgeForm } from "./lodge-form";

export const dynamic = "force-dynamic";

export default async function NewComplaintPage() {
  const session = await requireRole("citizen");
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return null;
  return <LodgeForm defaultLocality={cz.locality} defaultTown={cz.town} />;
}
