"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { requireUser } from "@/lib/session";
import { SUBJECTS } from "@/lib/subjects";

const teacherSchema = z.object({
  name: z.string().trim().min(1, "請輸入姓名").max(50),
  phone: z
    .string()
    .trim()
    .min(1, "請輸入電話")
    .regex(/^[0-9+()\-\s#]{8,20}$/, "電話格式不正確，只能有數字、空格、+ 和 -"),
  highSchool: z.string().trim().min(1, "請輸入就讀高中").max(50, "高中名稱最多 50 字"),
  university: z.string().trim().min(1, "請輸入就讀大學").max(80, "大學與科系最多 80 字"),
  gsatScore: z.string().trim().min(1, "請輸入學測成績").max(100, "學測成績最多 100 字"),
  headline: z.string().trim().min(1, "請輸入一句話介紹").max(80, "一句話介紹最多 80 字"),
  bio: z.string().trim().min(1, "請輸入教學特色").max(2000, "教學特色最多 2000 字"),
  education: z.string().trim().max(500, "其他經歷最多 500 字"),
  address: z.string().trim().max(200, "通訊地址最多 200 字"),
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

// 瀏覽器會先把照片縮成 600px 的 JPEG（約 100KB），這裡的上限只是防止繞過
const PHOTO_MAX_BYTES = 800 * 1024;

/** 用檔案開頭的位元組判斷圖片格式，不相信瀏覽器給的類型 */
function detectImageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  return null;
}

export async function updateTeacherProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("TEACHER");
  const parsed = teacherSchema.safeParse({
    ...Object.fromEntries(formData),
    subjects: formData.getAll("subjects"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, ...profile } = parsed.data;

  const current = await db.teacherProfile.findUniqueOrThrow({ where: { userId: user.id } });

  const upload = formData.get("photo");
  let photo: { data: Uint8Array<ArrayBuffer>; mimeType: string } | null = null;
  if (upload instanceof File && upload.size > 0) {
    if (upload.size > PHOTO_MAX_BYTES) return { error: "照片檔案太大，請換一張小一點的照片" };
    const data = new Uint8Array(await upload.arrayBuffer());
    const mimeType = detectImageType(data);
    if (!mimeType) return { error: "照片只接受 JPG、PNG 或 WebP 格式" };
    photo = { data, mimeType };
  } else if (!current.photoUpdatedAt) {
    return { error: "請上傳照片" };
  }

  const now = new Date();
  await db.$transaction([
    ...(photo
      ? [
          db.teacherPhoto.upsert({
            where: { userId: user.id },
            create: { userId: user.id, ...photo },
            update: photo,
          }),
        ]
      : []),
    db.user.update({
      where: { id: user.id },
      data: {
        name,
        teacherProfile: {
          update: {
            ...profile,
            ...(photo ? { photoUpdatedAt: now } : {}),
            // 被退件的老師修改資料後重新送審；已核准的老師維持核准
            ...(current.status === "REJECTED" ? { status: "PENDING" as const } : {}),
          },
        },
      },
    }),
  ]);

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
