import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// 右側 2×2 圖片格。之後有實際照片可以換成 <Image src="/hero/xxx.jpg" />
const TILES = [
  {
    label: "視訊上課",
    caption: "免安裝，打開瀏覽器就能上課",
    className: "from-sky-500 to-blue-700",
    icon: (
      <>
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
      </>
    ),
  },
  {
    label: "螢幕分享",
    caption: "講義、解題過程即時分享",
    className: "from-emerald-500 to-teal-700",
    icon: (
      <>
        <rect width="20" height="14" x="2" y="3" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),
  },
  {
    label: "彈性預約",
    caption: "挑老師開放的時段直接預約",
    className: "from-amber-400 to-orange-600",
    icon: (
      <>
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
      </>
    ),
  },
  {
    label: "嚴選老師",
    caption: "每位老師都經過平台審核",
    className: "from-violet-500 to-indigo-700",
    icon: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
];

const HIGHLIGHTS = [
  { tag: "學生", title: "依科目找老師，看完介紹再預約", href: "/teachers" },
  { tag: "老師", title: "註冊開課，自己安排可上課的時段", href: "/register?role=teacher" },
  { tag: "上課", title: "時間到從「我的課程」一鍵進教室", href: "/dashboard" },
  { tag: "安心", title: "只有預約的老師與學生能進入教室", href: "/teachers" },
];

export default async function HomePage() {
  const [teacherCount, subjectRows] = await Promise.all([
    db.teacherProfile.count({ where: { status: "APPROVED" } }),
    db.teacherProfile.findMany({ where: { status: "APPROVED" }, select: { subjects: true } }),
  ]);
  const subjectCount = new Set(subjectRows.flatMap((r) => r.subjects)).size;

  return (
    <div className="space-y-16 py-4 sm:py-8">
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <p className="text-sm font-bold text-slate-900">一對一線上家教</p>
          <h1 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            找到對的老師
            <br />
            在家就能上好課
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            學生依科目挑選經過審核的老師、預約時段，時間到了直接在網頁上視訊上課，不用安裝任何軟體。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/teachers" className="btn-primary px-5 py-2.5 text-base font-bold">
              開始找老師
            </Link>
            <Link href="/register?role=teacher" className="btn-secondary px-5 py-2.5 text-base">
              我想當老師
            </Link>
          </div>
          {teacherCount > 0 && (
            <p className="mt-6 text-xs text-slate-500">
              目前有 {teacherCount} 位老師開課，涵蓋 {subjectCount} 個科目
            </p>
          )}
        </div>

        <ul className="grid grid-cols-2 gap-3">
          {TILES.map((tile) => (
            <li
              key={tile.label}
              className={`relative flex aspect-[4/3] flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white sm:p-5 ${tile.className}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="absolute -right-4 -bottom-4 h-32 w-32 opacity-20 sm:h-40 sm:w-40"
              >
                {tile.icon}
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="h-8 w-8"
              >
                {tile.icon}
              </svg>
              <div className="relative">
                <p className="text-lg font-bold">{tile.label}</p>
                <p className="mt-0.5 hidden text-sm text-white/85 sm:block">{tile.caption}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" className="scroll-mt-20">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, i) => (
            <li key={item.tag}>
              <Link href={item.href} className="group block">
                <div className="h-1 bg-slate-300">
                  <div
                    className={`h-full bg-brand-600 transition-all ${i === 0 ? "w-1/2" : "w-0"} group-hover:w-full`}
                  />
                </div>
                <p className="mt-4 text-xs font-bold text-slate-900">{item.tag}</p>
                <p className="mt-2 leading-relaxed text-slate-700 group-hover:text-slate-900">
                  {item.title}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
