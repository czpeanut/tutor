import Link from "next/link";
import { redirect } from "next/navigation";
import { HudPanel } from "@/components/hud";
import { getCurrentUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md">
      <HudPanel index="ID" title="SIGN IN" sub="登入" footer={<span>AUTH // EMAIL + PASSWORD</span>}>
        <LoginForm />
        <p className="mt-5 text-center text-sm text-slate-600">
          還沒有帳號？
          <Link href="/register" className="font-bold text-sky-700 hover:underline">
            立即註冊
          </Link>
        </p>
      </HudPanel>
    </div>
  );
}
