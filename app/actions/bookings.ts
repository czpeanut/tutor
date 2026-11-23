"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { requireUser } from "@/lib/session";

const bookSchema = z.object({
  slotId: z.string().min(1),
  note: z.string().trim().max(500, "備註最多 500 字").default(""),
});

export async function bookSlot(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("STUDENT");
  const parsed = bookSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { slotId, note } = parsed.data;

  const slot = await db.timeSlot.findUnique({
    where: { id: slotId },
    include: { teacher: { include: { teacherProfile: true } } },
  });
  if (!slot || slot.teacher.teacherProfile?.status !== "APPROVED") {
    return { error: "找不到這個時段" };
  }
  if (slot.startAt.getTime() <= Date.now()) return { error: "這個時段已經過了" };

  const booked = await db.$transaction(async (tx) => {
    // 條件式更新確保同一時段只會被一個學生搶到
    const { count } = await tx.timeSlot.updateMany({
      where: { id: slotId, isBooked: false },
      data: { isBooked: true },
    });
    if (count === 0) return false;
    await tx.booking.create({
      data: { slotId, teacherId: slot.teacherId, studentId: user.id, note },
    });
    return true;
  });
  if (!booked) return { error: "這個時段剛剛被別人預約了，請選其他時段" };

  revalidatePath(`/teachers/${slot.teacherId}`);
  redirect("/dashboard");
}

export async function cancelBooking(bookingId: string) {
  const user = await requireUser("STUDENT", "TEACHER");

  await db.$transaction(async (tx) => {
    const booking = await tx.booking.findFirst({
      where: {
        id: bookingId,
        status: "CONFIRMED",
        OR: [{ studentId: user.id }, { teacherId: user.id }],
        // 只能在上課開始前取消
        slot: { startAt: { gt: new Date() } },
      },
    });
    if (!booking) return;
    await tx.booking.update({ where: { id: booking.id }, data: { status: "CANCELLED" } });
    await tx.timeSlot.update({ where: { id: booking.slotId }, data: { isBooked: false } });
  });

  revalidatePath("/dashboard");
}
