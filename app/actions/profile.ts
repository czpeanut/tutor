"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { requireUser } from "@/lib/session";
import { SUBJECTS } from "@/lib/subjects";

const teacherSchema = z.object({
  name: z.string().trim().min(1, "請輸入姓名").max(50),
  headline: z.string().trim().min(1, "請輸入一句話介紹").max(80, "一句話介紹最多 80 字"),
  bio: z.string().trim().min(1, "請輸入自我介紹").max(2000, "自我介紹最多 2000 字"),
  education: z.string().trim().max(500, "學經歷最多 500 字"),
  hourlyRate: z.coerce
    .number({ message: "請輸入時薪" })
    .int("時薪請輸入整數")
    .min(100, "時薪最低 100 元")
    .max(10000, "時薪最高 10000 元"),
  subjects: z
    .array(z.enum(SUBJECTS))
    .min(1, "至少選擇一個科目")
    .max(5, "最多選擇 5 個科目"),
});

export async function updateTeacherProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("TEACHER");
  const parsed = teacherSchema.safeParse({
    ...Object.fromEntries(formData),
    subjects: formData.getAll("subjects"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, ...profile } = parsed.data;

  const current = await db.teacherProfile.findUniqueOrThrow({ where: { userId: user.id } });
  await db.user.update({
    where: { id: user.id },
    data: {
      name,
      teacherProfile: {
        update: {
          ...profile,
          // 被退件的老師修改資料後重新送審；已核准的老師維持核准
          ...(current.status === "REJECTED" ? { status: "PENDING" as const } : {}),
        },
      },
    },
  });

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/teachers/${user.id}`);
  return { success: "已儲存" };
}

const studentSchema = z.object({
  name: z.string().trim().min(1, "請輸入姓名").max(50),
  grade: z.string().trim().max(30),
  goals: z.string().trim().max(1000, "學習目標最多 1000 字"),
  parentContact: z.string().trim().max(100),
});

export async function updateStudentProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("STUDENT");
  const parsed = studentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, ...profile } = parsed.data;

  await db.user.update({
    where: { id: user.id },
    data: { name, studentProfile: { upsert: { create: profile, update: profile } } },
  });

  revalidatePath("/dashboard", "layout");
  return { success: "已儲存" };
}
