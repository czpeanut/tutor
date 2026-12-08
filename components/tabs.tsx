"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 分段切換樣式的分頁（選中 = 藍底）
export function Tabs({ tabs }: { tabs: { href: string; label: string; code?: string }[] }) {
  const pathname = usePathname();
  // 最長前綴的分頁算作目前分頁，讓 /admin/teachers/xxx 也會標示「老師」
  const active = tabs
    .filter((t) => pathname === t.href || pathname.startsWith(`${t.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav className="inline-flex max-w-full gap-1 overflow-x-auto border border-slate-300 bg-white/90 p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`flex shrink-0 items-baseline gap-1.5 px-3 py-1.5 text-sm font-bold transition-colors ${
            tab.href === active ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-sky-50 hover:text-sky-700"
          }`}
        >
          {tab.code && (
            <span className={`hidden font-hud text-[10px] sm:inline ${tab.href === active ? "text-sky-100" : "text-slate-400"}`}>
              {tab.code}
            </span>
          )}
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
