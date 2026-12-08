"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { requireUser } from "@/lib/session";
import { parseTaipei } from "@/lib/time";

const DURATIONS = ["30", "60", "90", "120"] as const;

const slotSchema = z.object({
  date: z.string().min(1, "請選擇日期"),
  time: z.string().min(1, "請選擇開始時間"),
  duration: z.enum(DURATIONS, { message: "請選擇課程長度" }),
  repeatWeeks: z.coerce.number().int().min(1).max(12).default(1),
});

export async function createSlots(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("TEACHER");
  const parsed = slotSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { date, time, duration, repeatWeeks } = parsed.data;

  const firstStart = parseTaipei(date, time);
  if (!firstStart) return { error: "日期或時間格式不正確" };
  if (firstStart.getTime() <= Date.now()) return { error: "只能新增未來的時段" };

  const durationMs = Number(duration) * 60 * 1000;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const candidates = Array.from({ length: repeatWeeks }, (_, i) => {
    const startAt = new Date(firstStart.getTime() + i * weekMs);
    return { startAt, endAt: new Date(startAt.getTime() + durationMs) };
  });

  // 與既有時段重疊的就略過，其餘照樣建立
  const existing = await db.timeSlot.findMany({
    where: {
      teacherId: user.id,
      startAt: { lt: candidates[candidates.length - 1].endAt },
      endAt: { gt: candidates[0].startAt },
    },
    select: { startAt: true, endAt: true },
  });
  const toCreate = candidates.filter(
    (c) => !existing.some((e) => c.startAt < e.endAt && c.endAt > e.startAt),
  );
  if (toCreate.length === 0) return { error: "這個時段和既有時段重疊了" };

  await db.timeSlot.createMany({
    data: toCreate.map((c) => ({ ...c, teacherId: user.id })),
  });

  revalidatePath("/dashboard/slots");
  revalidatePath(`/teachers/${user.id}`);
  const skipped = candidates.length - toCreate.length;
  return {
    success:
      `已新增 ${toCreate.length} 個時段` + (skipped > 0 ? `（${skipped} 個因重疊略過）` : ""),
  };
}

export async function deleteSlot(slotId: string) {
  const user = await requireUser("TEACHER");
  // 已被預約的時段不能直接刪，要先取消預約
  await db.timeSlot.deleteMany({
    where: { id: slotId, teacherId: user.id, isBooked: false },
  });
  revalidatePath("/dashboard/slots");
  revalidatePath(`/teachers/${user.id}`);
}
