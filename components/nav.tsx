import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";

export async function Nav() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
        <Link href="/" className="text-lg font-bold text-brand-600">
          好學家教
        </Link>
        <Link href="/teachers" className="text-slate-600 hover:text-slate-900">
          找老師
        </Link>
        <div className="ml-auto flex items-center gap-4">
          {user ? (
            <>
              {user.role === "ADMIN" ? (
                <Link href="/admin" className="text-slate-600 hover:text-slate-900">
                  管理後台
                </Link>
              ) : (
                <Link href="/dashboard" className="text-slate-600 hover:text-slate-900">
                  我的課程
                </Link>
              )}
              <span className="hidden text-slate-500 sm:inline">{user.name}</span>
              <form action={logout}>
                <button className="text-slate-600 hover:text-slate-900">登出</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-slate-900">
                登入
              </Link>
              <Link href="/register" className="btn-primary">
                免費註冊
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
