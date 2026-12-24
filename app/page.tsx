import Link from "next/link";
import { HudCard, HudLabel, HudPanel, type Tone } from "@/components/hud";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const FEATURES: { code: string; label: string; caption: string; tone: Tone; icon: React.ReactNode }[] = [
  {
    code: "VIDEO LINK",
    label: "視訊上課",
    caption: "免安裝，打開瀏覽器就能上課",
    tone: "sky",
    icon: (
      <>
        <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
        <rect x="2" y="6" width="14" height="12" rx="2" />
      </>
    ),
  },
  {
    code: "SCREEN SHARE",
    label: "螢幕分享",
    caption: "講義、解題過程即時分享",
    tone: "emerald",
    icon: (
      <>
        <rect width="20" height="14" x="2" y="3" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),
  },
  {
    code: "BOOKING",
    label: "彈性預約",
    caption: "挑老師開放的時段直接預約",
    tone: "orange",
    icon: (
      <>
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
      </>
    ),
  },
  {
    code: "VERIFIED",
    label: "嚴選老師",
    caption: "每位老師都經過平台審核",
    tone: "violet",
    icon: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
];

const ICON_COLOR: Record<string, string> = {
  sky: "text-sky-600",
  emerald: "text-emerald-600",
  orange: "text-orange-600",
  violet: "text-violet-600",
};

const STEPS: { code: string; title: string; body: string; href: string; tone: Tone }[] = [
  { code: "STUDENT", title: "學生找老師", body: "依科目瀏覽，看完介紹再預約", href: "/teachers", tone: "sky" },
  { code: "TEACHER", title: "老師開課", body: "註冊後自己安排可上課的時段", href: "/register?role=teacher", tone: "emerald" },
  { code: "CLASSROOM", title: "一鍵進教室", body: "上課前 10 分鐘從「我的課程」進入", href: "/dashboard", tone: "orange" },
  { code: "SECURE", title: "只限本人", body: "只有預約的老師與學生能進入教室", href: "/teachers", tone: "violet" },
];

export default async function HomePage() {
  const [teacherCount, subjectRows] = await Promise.all([
    db.teacherProfile.count({ where: { status: "APPROVED" } }),
    db.teacherProfile.findMany({ where: { status: "APPROVED" }, select: { subjects: true } }),
  ]);
  const subjectCount = new Set(subjectRows.flatMap((r) => r.subjects)).size;

  return (
    <div className="space-y-5">
      <HudPanel
        index="01"
        title="LIVE TUTORING"
        sub="一對一線上家教"
        footer={
          <>
            <span>MATCH ENGINE // 老師審核制</span>
            <span className="font-mono-num">
              {String(teacherCount).padStart(2, "0")} TUTORS · {String(subjectCount).padStart(2, "0")} SUBJECTS
            </span>
          </>
        }
      >
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
          <div>
            <HudLabel code="MISSION">找到對的老師</HudLabel>
            <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight text-slate-900 sm:text-5xl">
              找到對的老師
              <br />
              在家就能<span className="text-orange-600">上好課</span>
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-slate-600">
              學生依科目挑選經過審核的老師、預約時段，時間到了直接在網頁上視訊上課，不用安裝任何軟體。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/teachers" className="btn-gold px-6 py-2.5">
                開始找老師
              </Link>
              <Link href="/register?role=teacher" className="btn-primary px-6 py-2.5">
                我想當老師
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-3">
            {FEATURES.map((f) => (
              <li key={f.code}>
                <HudCard tone={f.tone} className="flex aspect-[4/3] flex-col justify-between">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className={`h-8 w-8 ${ICON_COLOR[f.tone]}`}
                  >
                    {f.icon}
                  </svg>
                  <div>
                    <HudLabel code={f.code} tone={f.tone} />
                    <p className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">{f.label}</p>
                    <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">{f.caption}</p>
                  </div>
                </HudCard>
              </li>
            ))}
          </ul>
        </div>
      </HudPanel>

      <div id="how" className="scroll-mt-28">
        <HudPanel index="02" title="HOW IT WORKS" sub="如何上課">
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.code}>
                <Link href={step.href} className="group block h-full">
                  <HudCard tone={step.tone} className="h-full transition-colors group-hover:bg-sky-50/60">
                    <div className="flex items-baseline justify-between">
                      <HudLabel code={step.code} tone={step.tone} />
                      <span className="font-mono-num text-xs font-bold text-slate-400">0{i + 1}</span>
                    </div>
                    <p className="mt-2 font-bold text-slate-900">{step.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{step.body}</p>
                  </HudCard>
                </Link>
              </li>
            ))}
          </ol>
        </HudPanel>
      </div>
    </div>
  );
}
