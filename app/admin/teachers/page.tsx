import Link from "next/link";
import type { Prisma, TeacherStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { SUBJECTS } from "@/lib/subjects";
import { formatDateTime } from "@/lib/time";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { HudEmpty, HudPanel } from "@/components/hud";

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
          OR: [
            { user: { name: { contains: keyword, mode: "insensitive" } } },
            { user: { email: { contains: keyword, mode: "insensitive" } } },
            { phone: { contains: keyword } },
          ],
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
    <HudPanel
      index="01"
      title="TUTOR REGISTRY"
      sub="老師列表"
      bodyClassName="space-y-4"
      footer={
        <>
          <span>FILTER // 狀態・科目・關鍵字</span>
          <span className="font-mono-num">{String(teachers.length).padStart(2, "0")} RESULTS</span>
        </>
      }
    >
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
          placeholder="搜尋姓名、Email 或電話"
          className="input min-w-40 flex-1"
        />
        <button className="btn-primary">搜尋</button>
      </form>

      {teachers.length === 0 ? (
        <HudEmpty>沒有符合條件的老師。</HudEmpty>
      ) : (
        <div className="overflow-x-auto border border-slate-300">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b-2 border-sky-600/30 bg-sky-50 font-hud text-xs tracking-wider text-sky-800">
              <tr>
                <th className="px-4 py-3 font-bold">老師</th>
                <th className="px-4 py-3 font-bold">狀態</th>
                <th className="px-4 py-3 font-bold">科目</th>
                <th className="px-4 py-3 text-right font-bold">時薪</th>
                <th className="px-4 py-3 text-right font-bold">已完成</th>
                <th className="px-4 py-3 text-right font-bold">即將上課</th>
                <th className="px-4 py-3 text-right font-bold">開放時段</th>
                <th className="px-4 py-3 font-bold">註冊時間</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {teachers.map((t) => (
                <tr key={t.id} className="hover:bg-sky-50/50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/teachers/${t.user.id}`}
                      className="font-bold text-sky-700 hover:underline"
                    >
                      {t.user.name}
                    </Link>
                    <div className="text-xs text-slate-500">{t.user.email}</div>
                    {t.phone && <div className="font-mono-num text-xs text-slate-500">{t.phone}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <TeacherStatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {t.subjects.length > 0 ? t.subjects.join("、") : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num">
                    {t.hourlyRate > 0 ? `NT$ ${t.hourlyRate}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num">
                    {completedBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num">
                    {upcomingBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num">
                    {openSlotsBy.get(t.userId) ?? 0}
                  </td>
                  <td className="px-4 py-3 font-mono-num text-xs text-slate-500">
                    {formatDateTime(t.user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </HudPanel>
  );
}
