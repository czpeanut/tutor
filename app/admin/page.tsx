import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/time";
import { Directive, HudEmpty, HudPanel, HudStat, type Tone } from "@/components/hud";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireUser("ADMIN");
  const now = new Date();

  const [teacherCounts, studentCount, upcomingCount, completedCount, pending] = await Promise.all([
    db.teacherProfile.groupBy({ by: ["status"], _count: true }),
    db.user.count({ where: { role: "STUDENT" } }),
    db.booking.count({ where: { status: "CONFIRMED", slot: { endAt: { gt: now } } } }),
    db.booking.count({ where: { status: "CONFIRMED", slot: { endAt: { lte: now } } } }),
    db.teacherProfile.findMany({
      where: { status: "PENDING" },
      include: { user: { select: { id: true, name: true, email: true, createdAt: true } } },
      orderBy: { updatedAt: "asc" },
      take: 10,
    }),
  ]);
  const countOf = (status: string) => teacherCounts.find((c) => c.status === status)?._count ?? 0;
  const teacherTotal = teacherCounts.reduce((sum, c) => sum + c._count, 0);

  const stats: { code: string; label: string; value: number; tone: Tone; href?: string }[] = [
    { code: "TUTORS", label: "註冊老師", value: teacherTotal, tone: "sky", href: "/admin/teachers" },
    { code: "PENDING", label: "待審核", value: countOf("PENDING"), tone: "orange", href: "/admin/teachers?status=PENDING" },
    { code: "APPROVED", label: "已核准", value: countOf("APPROVED"), tone: "emerald", href: "/admin/teachers?status=APPROVED" },
    { code: "STUDENTS", label: "註冊學生", value: studentCount, tone: "violet" },
    { code: "UPCOMING", label: "即將上課", value: upcomingCount, tone: "sky" },
    { code: "DONE", label: "已完成課程", value: completedCount, tone: "slate" },
  ];

  return (
    <div className="space-y-5">
      {pending.length > 0 && (
        <Directive
          label="REVIEW"
          action={
            <Link href="/admin/teachers?status=PENDING" className="btn-secondary px-3 py-1 text-xs">
              查看全部
            </Link>
          }
        >
          有 {countOf("PENDING")} 位老師等待審核
        </Directive>
      )}

      <HudPanel index="01" title="OVERVIEW" sub="平台總覽" footer={<span>ADMIN_HUD // TUTOR REGISTRY</span>}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((s) => {
            const stat = <HudStat code={s.code} label={s.label} value={s.value} tone={s.tone} />;
            return (
              <li key={s.code}>
                {s.href ? (
                  <Link href={s.href} className="block transition-opacity hover:opacity-80">
                    {stat}
                  </Link>
                ) : (
                  stat
                )}
              </li>
            );
          })}
        </ul>
      </HudPanel>

      <HudPanel
        index="02"
        title="REVIEW QUEUE"
        sub="待審核老師"
        bodyClassName={pending.length ? "p-0 sm:p-0" : undefined}
        footer={<span className="font-mono-num">QUEUE {String(countOf("PENDING")).padStart(2, "0")}</span>}
      >
        {pending.length === 0 ? (
          <HudEmpty>目前沒有待審核的老師。</HudEmpty>
        ) : (
          <ul className="divide-y divide-slate-200">
            {pending.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/admin/teachers/${t.user.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 border-l-4 border-l-orange-500 px-4 py-2.5 text-sm hover:bg-orange-50/60"
                >
                  <span className="font-bold text-slate-900">{t.user.name}</span>
                  <span className="text-slate-500">{t.user.email}</span>
                  <span className="text-slate-500">
                    {t.headline ? t.subjects.join("、") : "尚未填寫個人檔案"}
                  </span>
                  <span className="ml-auto font-mono-num text-xs text-slate-400">
                    {formatDateTime(t.user.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </HudPanel>
    </div>
  );
}
