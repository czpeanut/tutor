import Link from "next/link";
import { redirect } from "next/navigation";
import { HudPanel } from "@/components/hud";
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

  const roles = [
    { href: "/register?role=student", label: "我是學生", active: !isTeacher },
    { href: "/register?role=teacher", label: "我是老師", active: isTeacher },
  ];

  return (
    <div className="mx-auto max-w-md">
      <HudPanel
        index="ID"
        title="REGISTER"
        sub="註冊"
        footer={<span>AUTH // {isTeacher ? "TEACHER" : "STUDENT"} ACCOUNT</span>}
      >
        <div className="mb-5 grid grid-cols-2 gap-1 border border-slate-300 bg-slate-100 p-1 text-sm font-bold">
          {roles.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className={`py-2 text-center transition-colors ${r.active ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-white"}`}
            >
              {r.label}
            </Link>
          ))}
        </div>
        {isTeacher && (
          <p className="mb-4 border border-l-4 border-sky-200 border-l-sky-600 bg-sky-50 px-3 py-2 text-sm text-sky-800">
            老師註冊後請填寫個人檔案，經平台審核通過後才會出現在老師列表。
          </p>
        )}
        <RegisterForm key={isTeacher ? "teacher" : "student"} role={isTeacher ? "TEACHER" : "STUDENT"} />
        <p className="mt-5 text-center text-sm text-slate-600">
          已經有帳號了？
          <Link href="/login" className="font-bold text-sky-700 hover:underline">
            登入
          </Link>
        </p>
      </HudPanel>
    </div>
  );
}
