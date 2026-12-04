import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";

export async function Nav() {
  const user = await getCurrentUser();

  const menu = [
    { href: "/teachers", label: "找老師" },
    ...(user ? [] : [{ href: "/register?role=teacher", label: "成為老師" }]),
    { href: "/#how", label: "如何上課" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* 與頁面內容同寬的置中容器，功能表緊跟在 Logo 旁，不鋪到螢幕兩側 */}
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4 text-[15px] sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-extrabold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-sm text-white">
            學
          </span>
          好學家教
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {menu.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-slate-600 hover:text-slate-900">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-5 text-sm">
          <Link href="/teachers" className="text-slate-600 hover:text-slate-900 md:hidden">
            找老師
          </Link>
          {user ? (
            <>
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                className="font-medium text-slate-700 hover:text-slate-900"
              >
                {user.role === "ADMIN" ? "管理後台" : "我的課程"}
              </Link>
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
              <Link href="/register" className="btn-primary px-3 py-1.5">
                免費註冊
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
