import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { role } = await searchParams;
  const isTeacher = role === "teacher";

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="mb-4 text-2xl font-bold">註冊</h1>
        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-medium">
          <Link
            href="/register?role=student"
            className={`rounded-md py-2 text-center ${!isTeacher ? "bg-white shadow-sm" : "text-slate-500"}`}
          >
            我是學生
          </Link>
          <Link
            href="/register?role=teacher"
            className={`rounded-md py-2 text-center ${isTeacher ? "bg-white shadow-sm" : "text-slate-500"}`}
          >
            我是老師
          </Link>
        </div>
        {isTeacher && (
          <p className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">
            老師註冊後請填寫個人檔案，經平台審核通過後才會出現在老師列表。
          </p>
        )}
        <RegisterForm key={isTeacher ? "teacher" : "student"} role={isTeacher ? "TEACHER" : "STUDENT"} />
        <p className="mt-6 text-center text-sm text-slate-600">
          已經有帳號了？
          <Link href="/login" className="text-brand-600 hover:underline">
            登入
          </Link>
        </p>
      </div>
    </div>
  );
}
