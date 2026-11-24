import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDateTime, formatRange } from "@/lib/time";
import { ReviewButtons } from "@/components/review-buttons";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";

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

  const stats = [
    { label: "已完成課程", value: completedCount },
    { label: "即將上課", value: upcoming.length },
    { label: "開放時段", value: teacher._count.slots },
    { label: "教過的學生", value: studentCount },
    { label: "取消的預約", value: cancelledCount },
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/teachers" className="text-sm text-slate-500 hover:text-slate-800">
        ← 回老師列表
      </Link>

      <div className="card space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{teacher.name}</h1>
          <TeacherStatusBadge status={profile.status} />
          <Link
            href={`/teachers/${teacher.id}`}
            className="ml-auto text-sm text-brand-600 hover:underline"
          >
            查看公開頁面
          </Link>
        </div>

        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[120px_1fr]">
          <dt className="text-slate-500">Email</dt>
          <dd>{teacher.email}</dd>
          <dt className="text-slate-500">註冊時間</dt>
          <dd>{formatDateTime(teacher.createdAt)}</dd>
          <dt className="text-slate-500">檔案更新時間</dt>
          <dd>{formatDateTime(profile.updatedAt)}</dd>
          <dt className="text-slate-500">時薪</dt>
          <dd>{profile.hourlyRate > 0 ? `NT$ ${profile.hourlyRate}` : "—"}</dd>
          <dt className="text-slate-500">科目</dt>
          <dd>{profile.subjects.length > 0 ? profile.subjects.join("、") : "—"}</dd>
          <dt className="text-slate-500">一句話介紹</dt>
          <dd>{profile.headline || "—"}</dd>
          <dt className="text-slate-500">自我介紹</dt>
          <dd className="whitespace-pre-line">{profile.bio || "—"}</dd>
          <dt className="text-slate-500">學經歷</dt>
          <dd className="whitespace-pre-line">{profile.education || "—"}</dd>
        </dl>

        <ReviewButtons userId={teacher.id} status={profile.status} />
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label} className="card p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
          </li>
        ))}
      </ul>

      <BookingTable title="即將上課" bookings={upcoming} emptyText="沒有即將上課的預約。" now={now} />
      <BookingTable title="歷史紀錄" bookings={history} emptyText="還沒有上課紀錄。" now={now} />
    </div>
  );
}

function BookingTable({
  title,
  bookings,
  emptyText,
  now,
}: {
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
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {bookings.length === 0 ? (
        <p className="card text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">時間</th>
                <th className="px-4 py-3 font-medium">學生</th>
                <th className="px-4 py-3 font-medium">備註</th>
                <th className="px-4 py-3 font-medium">狀態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatRange(b.slot.startAt, b.slot.endAt)}
                  </td>
                  <td className="px-4 py-3">
                    {b.student.name}
                    <div className="text-xs text-slate-500">{b.student.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.note || "—"}</td>
                  <td className="px-4 py-3">
                    <BookingStatusBadge status={b.status} ended={b.slot.endAt <= now} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function BookingStatusBadge({ status, ended }: { status: string; ended: boolean }) {
  if (status === "CANCELLED") return <span className="badge bg-slate-100 text-slate-500">已取消</span>;
  if (ended) return <span className="badge bg-green-100 text-green-800">已完成</span>;
  return <span className="badge bg-brand-100 text-brand-700">已預約</span>;
}
