import Link from "next/link";
import type { Prisma, TeacherStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { SUBJECTS } from "@/lib/subjects";
import { formatDateTime } from "@/lib/time";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";

export const dynamic = "force-dynamic";

const STATUS_FILTERS: { value: TeacherStatus | ""; label: string }[] = [
  { value: "", label: "全部" },
  { value: "PENDING", label: "待審核" },
  { value: "APPROVED", label: "已核准" },
  { value: "REJECTED", label: "未通過" },
];

function countMap(rows: { teacherId: string; _count: number }[]) {
  return new Map(rows.map((r) => [r.teacherId, r._count]));
}

export default async function AdminTeachersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; subject?: string; q?: string }>;
}) {
  await requireUser("ADMIN");
  const params = await searchParams;
  const status = STATUS_FILTERS.find((f) => f.value && f.value === params.status)?.value || undefined;
  const subject = params.subject || undefined;
  const keyword = params.q?.trim() || undefined;
  const now = new Date();

  const where: Prisma.TeacherProfileWhereInput = {
    ...(status ? { status } : {}),
    ...(subject ? { subjects: { has: subject } } : {}),
    ...(keyword
      ? {
          user: {
            OR: [
              { name: { contains: keyword, mode: "insensitive" } },
              { email: { contains: keyword, mode: "insensitive" } },
            ],
          },
        }
      : {}),
  };

  const [teachers, completed, upcoming, openSlots] = await Promise.all([
    db.teacherProfile.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true, createdAt: true } } },
      orderBy: { user: { createdAt: "desc" } },
    }),
    db.booking.groupBy({
      by: ["teacherId"],
      where: { status: "CONFIRMED", slot: { endAt: { lte: now } } },
      _count: true,
    }),
    db.booking.groupBy({
      by: ["teacherId"],
      where: { status: "CONFIRMED", slot: { endAt: { gt: now } } },
      _count: true,
    }),
    db.timeSlot.groupBy({
      by: ["teacherId"],
      where: { isBooked: false, startAt: { gt: now } },
      _count: true,
    }),
  ]);
  const completedBy = countMap(completed);
  const upcomingBy = countMap(upcoming);
  const openSlotsBy = countMap(openSlots);

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap gap-2">
        <select name="status" defaultValue={status ?? ""} className="input w-auto">
          {STATUS_FILTERS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <select name="subject" defaultValue={subject ?? ""} className="input w-auto">
          <option value="">全部科目</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          name="q"
          defaultValue={keyword ?? ""}
          placeholder="搜尋姓名或 Email"
          className="input min-w-0 flex-1"
        />
        <button className="btn-primary">搜尋</button>
      </form>

      <p className="text-sm text-slate-500">共 {teachers.length} 位老師</p>

      {teachers.length === 0 ? (
        <p className="card text-center text-sm text-slate-500">沒有符合條件的老師。</p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">老師</th>
                <th className="px-4 py-3 font-medium">狀態</th>
                <th className="px-4 py-3 font-medium">科目</th>
                <th className="px-4 py-3 text-right font-medium">時薪</th>
                <th className="px-4 py-3 text-right font-medium">已完成</th>
                <th className="px-4 py-3 text-right font-medium">即將上課</th>
                <th className="px-4 py-3 text-right font-medium">開放時段</th>
                <th className="px-4 py-3 font-medium">註冊時間</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/teachers/${t.user.id}`}
                      className="font-medium text-brand-600 hover:underline"
                    >
                      {t.user.name}
                    </Link>
                    <div className="text-xs text-slate-500">{t.user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <TeacherStatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {t.subjects.length > 0 ? t.subjects.join("、") : "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {t.hourlyRate > 0 ? `NT$ ${t.hourlyRate}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {completedBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {upcomingBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {openSlotsBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(t.user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
