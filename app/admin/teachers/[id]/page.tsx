import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDateTime, formatRange } from "@/lib/time";
import { ReviewButtons } from "@/components/review-buttons";
import { TeacherPhoto } from "@/components/teacher-photo";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { HudDivider, HudEmpty, HudPanel, HudStat, HudTag, type Tone } from "@/components/hud";

export const dynamic = "force-dynamic";

export default async function AdminTeacherDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser("ADMIN");
  const { id } = await params;
  const now = new Date();

  const teacher = await db.user.findUnique({
    where: { id },
    include: {
      teacherProfile: true,
      bookingsAsTeacher: {
        include: { slot: true, student: { select: { name: true, email: true } } },
        orderBy: { slot: { startAt: "desc" } },
      },
      _count: { select: { slots: { where: { isBooked: false, startAt: { gt: now } } } } },
    },
  });
  const profile = teacher?.teacherProfile;
  if (!teacher || !profile) notFound();

  const bookings = teacher.bookingsAsTeacher;
  const upcoming = bookings
    .filter((b) => b.status === "CONFIRMED" && b.slot.endAt > now)
    .reverse();
  const history = bookings.filter((b) => !upcoming.includes(b));
  const completedCount = history.filter((b) => b.status === "CONFIRMED").length;
  const cancelledCount = history.length - completedCount;
  const studentCount = new Set(
    bookings.filter((b) => b.status === "CONFIRMED").map((b) => b.studentId),
  ).size;

  const stats: { code: string; label: string; value: number; tone: Tone }[] = [
    { code: "DONE", label: "已完成", value: completedCount, tone: "emerald" },
    { code: "UPCOMING", label: "即將上課", value: upcoming.length, tone: "sky" },
    { code: "SLOTS", label: "開放時段", value: teacher._count.slots, tone: "violet" },
    { code: "STUDENTS", label: "學生數", value: studentCount, tone: "orange" },
    { code: "CANCEL", label: "取消", value: cancelledCount, tone: "slate" },
  ];

  const fields: [string, React.ReactNode][] = [
    ["EMAIL", teacher.email],
    ["電話", profile.phone ? <span key="p" className="font-mono-num">{profile.phone}</span> : "—"],
    ["通訊地址", profile.address || "—"],
    ["就讀高中", profile.highSchool || "—"],
    ["就讀大學", profile.university || "—"],
    ["學測成績（不公開）", profile.gsatScore || "—"],
    ["註冊時間", <span key="c" className="font-mono-num">{formatDateTime(teacher.createdAt)}</span>],
    ["檔案更新", <span key="u" className="font-mono-num">{formatDateTime(profile.updatedAt)}</span>],
    ["時薪", profile.hourlyRate > 0 ? <span key="r" className="font-mono-num">NT$ {profile.hourlyRate}</span> : "—"],
    [
      "科目",
      profile.subjects.length > 0 ? (
        <span key="s" className="flex flex-wrap gap-1.5">
          {profile.subjects.map((s) => (
            <HudTag key={s}>{s}</HudTag>
          ))}
        </span>
      ) : (
        "—"
      ),
    ],
    ["一句話介紹", profile.headline || "—"],
    ["教學特色", <span key="b" className="whitespace-pre-line">{profile.bio || "—"}</span>],
    ["學經歷", <span key="e" className="whitespace-pre-line">{profile.education || "—"}</span>],
  ];

  return (
    <div className="space-y-5">
      <Link href="/admin/teachers" className="font-hud text-sm font-bold tracking-wider text-slate-500 hover:text-sky-700">
        &lt;&lt; BACK // 回老師列表
      </Link>

      <HudPanel
        index="01"
        title="TUTOR FILE"
        sub={teacher.name}
        action={
          <div className="flex items-center gap-3">
            <TeacherStatusBadge status={profile.status} />
            <Link href={`/teachers/${teacher.id}`} className="btn-secondary px-3 py-1 text-xs">
              查看公開頁面
            </Link>
          </div>
        }
        footer={<span>REVIEW // 核准後才會出現在老師列表</span>}
        bodyClassName="space-y-5"
      >
        <TeacherPhoto
          userId={teacher.id}
          name={teacher.name}
          photoUpdatedAt={profile.photoUpdatedAt}
          className="h-32 w-32"
        />
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[120px_1fr]">
          {fields.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-hud text-xs font-bold tracking-wider text-sky-700 sm:pt-0.5">{k}</dt>
              <dd className="text-slate-800">{v}</dd>
            </div>
          ))}
        </dl>
        <HudDivider />
        <ReviewButtons userId={teacher.id} status={profile.status} />
      </HudPanel>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <li key={s.code}>
            <HudStat code={s.code} label={s.label} value={s.value} tone={s.tone} />
          </li>
        ))}
      </ul>

      <BookingTable index="02" code="UPCOMING" title="即將上課" bookings={upcoming} emptyText="沒有即將上課的預約。" now={now} />
      <BookingTable index="03" code="LOG" title="歷史紀錄" bookings={history} emptyText="還沒有上課紀錄。" now={now} />
    </div>
  );
}

function BookingTable({
  index,
  code,
  title,
  bookings,
  emptyText,
  now,
}: {
  index: string;
  code: string;
  title: string;
  bookings: {
    id: string;
    status: "CONFIRMED" | "CANCELLED";
    note: string;
    slot: { startAt: Date; endAt: Date };
    student: { name: string; email: string };
  }[];
  emptyText: string;
  now: Date;
}) {
  return (
    <HudPanel
      index={index}
      title={code}
      sub={title}
      bodyClassName={bookings.length ? "p-0 sm:p-0" : undefined}
      footer={<span className="font-mono-num">{String(bookings.length).padStart(2, "0")} RECORDS</span>}
    >
      {bookings.length === 0 ? (
        <HudEmpty>{emptyText}</HudEmpty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b-2 border-sky-600/30 bg-sky-50 font-hud text-xs tracking-wider text-sky-800">
              <tr>
                <th className="px-4 py-2.5 font-bold">時間</th>
                <th className="px-4 py-2.5 font-bold">學生</th>
                <th className="px-4 py-2.5 font-bold">備註</th>
                <th className="px-4 py-2.5 font-bold">狀態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-sky-50/50">
                  <td className="px-4 py-2.5 font-mono-num whitespace-nowrap">
                    {formatRange(b.slot.startAt, b.slot.endAt)}
                  </td>
                  <td className="px-4 py-2.5">
                    {b.student.name}
                    <div className="text-xs text-slate-500">{b.student.email}</div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{b.note || "—"}</td>
                  <td className="px-4 py-2.5">
                    <BookingStatusBadge status={b.status} ended={b.slot.endAt <= now} />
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

function BookingStatusBadge({ status, ended }: { status: string; ended: boolean }) {
  if (status === "CANCELLED") return <HudTag tone="slate">已取消</HudTag>;
  if (ended) return <HudTag tone="emerald">已完成</HudTag>;
  return <HudTag tone="sky">已預約</HudTag>;
}
