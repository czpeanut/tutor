import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/time";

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

  const stats = [
    { label: "註冊老師", value: teacherTotal, href: "/admin/teachers" },
    { label: "待審核老師", value: countOf("PENDING"), href: "/admin/teachers?status=PENDING" },
    { label: "已核准老師", value: countOf("APPROVED"), href: "/admin/teachers?status=APPROVED" },
    { label: "註冊學生", value: studentCount },
    { label: "即將上課", value: upcomingCount },
    { label: "已完成課程", value: completedCount },
  ];

  return (
    <div className="space-y-8">
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stats.map((s) => {
          const body = (
            <>
              <p className="text-sm text-slate-500">{s.label}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{s.value}</p>
            </>
          );
          return (
            <li key={s.label}>
              {s.href ? (
                <Link href={s.href} className="card block hover:border-brand-500">
                  {body}
                </Link>
              ) : (
                <div className="card">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <section>
        <h2 className="mb-3 text-lg font-semibold">待審核老師</h2>
        {pending.length === 0 ? (
          <p className="card text-center text-sm text-slate-500">目前沒有待審核的老師。</p>
        ) : (
          <ul className="card divide-y divide-slate-100 p-0">
            {pending.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/admin/teachers/${t.user.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3 text-sm hover:bg-slate-50"
                >
                  <span className="font-medium text-slate-900">{t.user.name}</span>
                  <span className="text-slate-500">{t.user.email}</span>
                  <span className="text-slate-500">
                    {t.headline ? t.subjects.join("、") : "尚未填寫個人檔案"}
                  </span>
                  <span className="ml-auto text-xs text-slate-400">
                    註冊於 {formatDateTime(t.user.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
