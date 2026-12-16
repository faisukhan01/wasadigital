"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { CATEGORY_SLA, LOCALITY_TOWN } from "@/lib/utils";
import { revalidatePath } from "next/cache";

export type LodgeState = { error?: string; ok?: string; id?: string };

export async function lodgeComplaint(_prev: LodgeState, formData: FormData): Promise<LodgeState> {
  const session = await requireRole("citizen");
  const citizen = await db.citizen.findUnique({ where: { id: session.id } });
  if (!citizen) return { error: "Session expired — sign in again." };

  const category = String(formData.get("category") ?? "");
  const locality = String(formData.get("locality") ?? citizen.locality);
  const address = String(formData.get("addr") ?? "").trim();
  const landmark = String(formData.get("landmark") ?? "").trim();
  const desc = String(formData.get("desc") ?? "").trim();

  if (!category) return { error: "Select a category to continue." };
  if (address.length < 6) return { error: "Enter the house / street where the fault is." };
  if (desc.length < 6) return { error: "A sentence or two helps the crew arrive prepared." };

  const count = await db.complaint.count();
  const id = `WSD-2026-${String(count + 1).padStart(4, "0")}`;
  const slaH = CATEGORY_SLA[category] ?? 24;
  const nowD = new Date();
  const town = LOCALITY_TOWN[locality] ?? citizen.town;

  await db.complaint.create({
    data: {
      id, category, severity: "Medium", status: "Open", town, locality,
      address: landmark ? `${address} (${landmark})` : address,
      desc, citizenId: citizen.id, citizenName: citizen.name, consumerNo: citizen.consumerNo,
      createdAt: nowD, slaDue: new Date(nowD.getTime() + slaH * 3600e3), breach: false,
    },
  });
  await db.notification.create({ data: { role: "admin", t: `New complaint ${id} — ${category} (${locality})`, when: nowD, unread: true } });
  await db.notification.create({ data: { role: "citizen", t: `Complaint ${id} lodged — ${category} (SLA ${slaH}h)`, when: nowD, unread: true } });
  await db.event.create({ data: { icon: "file-plus-2", color: "var(--sky)", t: `Complaint ${id} lodged`, sub: `${category} — ${locality}`, when: nowD } });

  revalidatePath("/citizen");
  revalidatePath("/citizen/complaints");
  revalidatePath("/admin");
  revalidatePath("/admin/complaints");

  return { ok: `Complaint ${id} registered — the SLA clock has started and the ${town} formation has been notified.`, id };
}
