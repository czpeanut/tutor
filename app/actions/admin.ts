"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function setTeacherStatus(userId: string, status: "APPROVED" | "REJECTED") {
  await requireUser("ADMIN");
  await db.teacherProfile.update({ where: { userId }, data: { status } });
  revalidatePath("/admin", "layout");
  revalidatePath("/teachers");
}
