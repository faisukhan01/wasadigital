"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function requestTanker(formData: FormData): Promise<void> {
  const session = await requireRole("citizen");
  const cz = await db.citizen.findUnique({ where: { id: session.id } });
  if (!cz) return;
  const count = await db.tankerRequest.count();
  const capacity = String(formData.get("capacity") ?? "1,000 gal");
  const date = String(formData.get("date") ?? "");
  const when = date ? new Date(date) : new Date(Date.now() + 12 * 3600e3);

  await db.tankerRequest.create({
    data: {
      id: `TR-${String(count + 41).padStart(4, "0")}`,
      citizenId: cz.id, citizenName: cz.name, locality: cz.locality, town: cz.town,
      capacity, date: when, status: "Requested", requestedAt: new Date(),
    },
  });
  await db.notification.create({ data: { role: "admin", t: `Tanker request ${capacity} — ${cz.locality} (${cz.name})`, when: new Date(), unread: true } });
  revalidatePath("/citizen/tanker");
  revalidatePath("/citizen");
  revalidatePath("/admin/fleet");
}
