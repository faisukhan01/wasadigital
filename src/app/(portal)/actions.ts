"use server";

import { clearSession } from "@/lib/session";
import { redirect } from "next/navigation";

export async function signOutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
