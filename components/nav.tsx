import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/session";
import { BrandMark } from "./hud";

const STATUS = { STUDENT: "STUDENT ACCESS", TEACHER: "TEACHER ACCESS", ADMIN: "ADMIN ACCESS" } as const;

export async function Nav() {
  const user = await getCurrentUser();

  const menu = [
    { href: "/teachers", code: "TUTORS", label: "找老師" },
    ...(user ? [] : [{ href: "/register?role=teacher", code: "JOIN", label: "成為老師" }]),
    { href: "/#how", code: "GUIDE", label: "如何上課" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-sky-600/40 bg-white/95 shadow-sm backdrop-blur-md">
      {/* 遙測條 */}
      <div className="border-b border-slate-300 bg-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1 font-hud text-[11px] sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span className="chamfer-btn shrink-0 bg-sky-600 px-3 py-0.5 font-bold text-white">{BRAND.system}</span>
            <span className="font-bold tracking-widest text-sky-600">&gt;&gt;</span>
            <span className="hidden truncate text-slate-600 sm:inline">{BRAND.tagline}</span>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse bg-emerald-500" />
            {user ? STATUS[user.role] : "ONLINE"}
          </span>
        </div>
      </div>

      {/* 品牌列：與頁面內容同寬置中，功能表緊跟在品牌旁 */}
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-2 sm:px-6">
        <Link href="/" aria-label="回首頁" className="shrink-0">
          <BrandMark />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {menu.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex items-baseline gap-1.5 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700"
              >
                <span className="font-hud text-[10px] text-slate-400 group-hover:text-sky-600">{item.code}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-3 text-sm">
          <Link href="/teachers" className="font-bold text-slate-700 hover:text-sky-700 md:hidden">
            找老師
          </Link>
          {user ? (
            <>
              <span className="hidden text-xs text-slate-500 sm:inline">{user.name}</span>
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                className="btn-dark px-3 py-1.5 text-xs"
              >
                {user.role === "ADMIN" ? "管理後台" : "我的課程"}
              </Link>
              <form action={logout}>
                <button className="text-xs font-bold text-slate-500 hover:text-rose-600">登出</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-xs font-bold text-slate-600 hover:text-sky-700">
                登入
              </Link>
              <Link href="/register" className="btn-primary px-3 py-1.5 text-xs">
                免費註冊
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
