"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { revalidatePath } from "next/cache";

export type PayState = { error?: string; ok?: string; txn?: string };

/** Simulated payment gateway — mirrors the agency's stationery formats; ~12% declines for the error path. */
export async function payBill(billId: string, method: string): Promise<PayState> {
  const session = await requireRole("citizen");
  const bill = await db.bill.findUnique({ where: { id: billId } });
  if (!bill || bill.citizenId !== session.id) return { error: "Bill not found on your account." };
  if (bill.status === "Paid") return { error: "This bill is already paid." };

  // simulated gateway: small deterministic-ish decline rate keeps the error path honest
  if (Math.random() < 0.12) return { error: "The simulated gateway declined the transaction — try again or switch method." };

  const txn = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
  await db.$transaction([
    db.payment.create({
      data: { id: `PAY-${Date.now().toString(36).toUpperCase()}`, billId: bill.id, citizenId: bill.citizenId, amount: bill.amount, method, paidOn: new Date(), txn },
    }),
    db.bill.update({ where: { id: bill.id }, data: { status: "Paid" } }),
    db.notification.create({ data: { role: "citizen", t: `Payment of Rs ${bill.amount.toLocaleString("en-PK")} received for ${bill.id} (${method})`, when: new Date(), unread: true } }),
  ]);

  revalidatePath("/citizen");
  revalidatePath("/citizen/bills");
  revalidatePath("/admin");
  revalidatePath("/admin/billing");
  return { ok: `Payment successful — ${txn}`, txn };
}
