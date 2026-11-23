import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { CLASSROOM_CLOSE_AFTER_MS, formatRange, isClassroomOpen } from "@/lib/time";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { CancelBookingButton } from "./cancel-booking-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("STUDENT", "TEACHER");
  const isTeacher = user.role === "TEACHER";
  const now = new Date();

  const [bookings, teacherProfile] = await Promise.all([
    db.booking.findMany({
      where: isTeacher ? { teacherId: user.id } : { studentId: user.id },
      include: {
        slot: true,
        teacher: { select: { id: true, name: true } },
        student: { select: { name: true } },
      },
      orderBy: { slot: { startAt: "asc" } },
    }),
    isTeacher ? db.teacherProfile.findUnique({ where: { userId: user.id } }) : null,
  ]);

  const upcoming = bookings.filter(
    (b) =>
      b.status === "CONFIRMED" && b.slot.endAt.getTime() + CLASSROOM_CLOSE_AFTER_MS > now.getTime(),
  );
  const history = bookings.filter((b) => !upcoming.includes(b)).reverse();

  return (
    <div className="space-y-8">
      {teacherProfile && teacherProfile.status !== "APPROVED" && (
        <div className="card flex flex-wrap items-center gap-3 border-amber-200 bg-amber-50">
          <TeacherStatusBadge status={teacherProfile.status} />
          <p className="flex-1 text-sm text-amber-900">
            {teacherProfile.status === "PENDING"
              ? "你的老師資格正在審核中。請先把個人檔案填完整，審核通過後學生就能找到你。"
              : "你的老師資格未通過審核，請修改個人檔案後會自動重新送審。"}
          </p>
          <Link href="/dashboard/profile" className="btn-secondary">
            編輯個人檔案
          </Link>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">即將上課</h2>
        {upcoming.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            目前沒有預約的課程。
            {!isTeacher && (
              <Link href="/teachers" className="ml-1 text-brand-600 hover:underline">
                去找老師
              </Link>
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((b) => {
              const open = isClassroomOpen(b.slot.startAt, b.slot.endAt, now);
              return (
                <li key={b.id} className="card flex flex-wrap items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">
                      {formatRange(b.slot.startAt, b.slot.endAt)}
                    </p>
                    <p className="text-sm text-slate-600">
                      {isTeacher ? `學生：${b.student.name}` : `老師：${b.teacher.name}`}
                    </p>
                    {b.note && <p className="mt-1 text-sm text-slate-500">備註：{b.note}</p>}
                  </div>
                  <div className="flex gap-2">
                    {b.slot.startAt > now && <CancelBookingButton bookingId={b.id} />}
                    {open ? (
                      <Link href={`/classroom/${b.id}`} className="btn-primary">
                        進入教室
                      </Link>
                    ) : (
                      <span className="btn-secondary pointer-events-none opacity-60">
                        上課前 10 分鐘開放
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {history.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">歷史紀錄</h2>
          <ul className="card divide-y divide-slate-100 p-0">
            {history.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-4 px-6 py-3 text-sm">
                <span>{formatRange(b.slot.startAt, b.slot.endAt)}</span>
                <span className="text-slate-600">
                  {isTeacher ? b.student.name : b.teacher.name}
                </span>
                <span
                  className={`badge ${b.status === "CANCELLED" ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-800"}`}
                >
                  {b.status === "CANCELLED" ? "已取消" : "已完成"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
