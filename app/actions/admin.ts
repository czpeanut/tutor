"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { teacherReviewedMail } from "@/lib/notifications";
import { requireUser } from "@/lib/session";

export async function setTeacherStatus(userId: string, status: "APPROVED" | "REJECTED") {
  await requireUser("ADMIN");
  const before = await db.teacherProfile.findUniqueOrThrow({
    where: { userId },
    include: { user: { select: { name: true, email: true } } },
  });
  await db.teacherProfile.update({ where: { userId }, data: { status } });

  // 核准、或審核中被退件時通知老師；已核准的老師被停權由管理員另行聯絡
  if (status !== before.status && (status === "APPROVED" || before.status === "PENDING")) {
    const mail = teacherReviewedMail(before.user, status === "APPROVED");
    after(() => sendMail(mail));
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/teachers");
}
