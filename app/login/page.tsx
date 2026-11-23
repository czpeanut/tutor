import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="mb-6 text-2xl font-bold">登入</h1>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-slate-600">
          還沒有帳號？
          <Link href="/register" className="text-brand-600 hover:underline">
            立即註冊
          </Link>
        </p>
      </div>
    </div>
  );
}
