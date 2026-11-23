"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { createSession, deleteSession } from "@/lib/session";

const registerSchema = z.object({
  role: z.enum(["STUDENT", "TEACHER"]),
  name: z.string().trim().min(1, "請輸入姓名").max(50, "姓名太長"),
  email: z.string().trim().toLowerCase().email("Email 格式不正確"),
  password: z.string().min(8, "密碼至少 8 個字元").max(100, "密碼太長"),
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { role, name, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "這個 Email 已經註冊過了" };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await db.user.create({
    data: {
      role,
      name,
      email,
      passwordHash,
      ...(role === "TEACHER"
        ? { teacherProfile: { create: {} } }
        : { studentProfile: { create: {} } }),
    },
  });

  await createSession(user.id);
  // 老師註冊後先去填個人檔案，送審才有意義
  redirect(role === "TEACHER" ? "/dashboard/profile" : "/dashboard");
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email 格式不正確"),
  password: z.string().min(1, "請輸入密碼"),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password } = parsed.data;

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Email 或密碼錯誤" };
  }

  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
