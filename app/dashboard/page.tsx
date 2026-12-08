import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { CLASSROOM_CLOSE_AFTER_MS, formatRange, isClassroomOpen } from "@/lib/time";
import { Directive, HudCard, HudEmpty, HudLabel, HudPanel, HudTag } from "@/components/hud";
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

  const live = upcoming.filter((b) => isClassroomOpen(b.slot.startAt, b.slot.endAt, now));

  return (
    <div className="space-y-5">
      {teacherProfile && teacherProfile.status !== "APPROVED" && (
        <Directive
          label={teacherProfile.status === "PENDING" ? "REVIEW" : "REJECTED"}
          action={
            <Link href="/dashboard/profile" className="btn-secondary px-3 py-1 text-xs">
              編輯個人檔案
            </Link>
          }
        >
          {teacherProfile.status === "PENDING"
            ? "老師資格審核中：請先把個人檔案填完整，通過後學生就能找到你。"
            : "老師資格未通過：修改個人檔案後會自動重新送審。"}
        </Directive>
      )}
      {live.length > 0 && (
        <Directive
          label="LIVE"
          action={
            <Link href={`/classroom/${live[0].id}`} className="btn-primary px-3 py-1 text-xs">
              進入教室
            </Link>
          }
        >
          教室已開放：{formatRange(live[0].slot.startAt, live[0].slot.endAt)}
        </Directive>
      )}

      <HudPanel
        index="01"
        title="SCHEDULE"
        sub="即將上課"
        footer={
          <>
            <span>CLASSROOM OPENS T-10 MIN</span>
            <span className="font-mono-num">{String(upcoming.length).padStart(2, "0")} UPCOMING</span>
          </>
        }
      >
        {upcoming.length === 0 ? (
          <HudEmpty>
            目前沒有預約的課程。
            {!isTeacher && (
              <Link href="/teachers" className="ml-1 font-bold text-sky-700 hover:underline">
                去找老師
              </Link>
            )}
          </HudEmpty>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((b) => {
              const open = isClassroomOpen(b.slot.startAt, b.slot.endAt, now);
              return (
                <li key={b.id}>
                  <HudCard tone={open ? "emerald" : "sky"} className="flex flex-wrap items-center gap-4">
                    <div className="w-full min-w-0 space-y-1 sm:w-auto sm:flex-1">
                      <HudLabel code={open ? "LIVE" : "BOOKED"} tone={open ? "emerald" : "sky"} />
                      <p className="font-mono-num font-bold text-slate-900">
                        {formatRange(b.slot.startAt, b.slot.endAt)}
                      </p>
                      <p className="text-sm text-slate-600">
                        {isTeacher ? `學生：${b.student.name}` : `老師：${b.teacher.name}`}
                      </p>
                      {b.note && <p className="text-sm text-slate-500">備註：{b.note}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {b.slot.startAt > now && <CancelBookingButton bookingId={b.id} />}
                      {open ? (
                        <Link href={`/classroom/${b.id}`} className="btn-primary">
                          進入教室
                        </Link>
                      ) : (
                        <span className="btn border border-dashed border-slate-300 bg-slate-50 text-slate-500">
                          上課前 10 分鐘開放
                        </span>
                      )}
                    </div>
                  </HudCard>
                </li>
              );
            })}
          </ul>
        )}
      </HudPanel>

      {history.length > 0 && (
        <HudPanel index="02" title="LOG" sub="歷史紀錄" bodyClassName="p-0 sm:p-0">
          <ul className="divide-y divide-slate-200">
            {history.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
                <span className="font-mono-num">{formatRange(b.slot.startAt, b.slot.endAt)}</span>
                <span className="text-slate-600">{isTeacher ? b.student.name : b.teacher.name}</span>
                {b.status === "CANCELLED" ? (
                  <HudTag tone="slate">已取消</HudTag>
                ) : (
                  <HudTag tone="emerald">已完成</HudTag>
                )}
              </li>
            ))}
          </ul>
        </HudPanel>
      )}
    </div>
  );
}
