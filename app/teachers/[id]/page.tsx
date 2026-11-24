import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { formatRange } from "@/lib/time";
import { BookingForm } from "./booking-form";

export const dynamic = "force-dynamic";

export default async function TeacherPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [teacher, viewer] = await Promise.all([
    db.user.findUnique({
      where: { id },
      include: {
        teacherProfile: true,
        slots: {
          where: { isBooked: false, startAt: { gt: new Date() } },
          orderBy: { startAt: "asc" },
          take: 50,
        },
      },
    }),
    getCurrentUser(),
  ]);

  const profile = teacher?.teacherProfile;
  // 未核准的老師頁面只有本人與管理員看得到（預覽、審核用）
  const canPreview = viewer?.id === teacher?.id || viewer?.role === "ADMIN";
  if (!teacher || !profile || (profile.status !== "APPROVED" && !canPreview)) notFound();

  const slots = teacher.slots.map((s) => ({ id: s.id, label: formatRange(s.startAt, s.endAt) }));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="card space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{teacher.name}</h1>
          <p className="mt-1 text-slate-600">{profile.headline}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.subjects.map((s) => (
              <span key={s} className="badge bg-brand-50 text-brand-700">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-2 font-semibold">自我介紹</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{profile.bio}</p>
        </div>
        {profile.education && (
          <div>
            <h2 className="mb-2 font-semibold">學經歷</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.education}
            </p>
          </div>
        )}
      </div>

      <aside className="card h-fit space-y-4">
        <p className="text-2xl font-bold text-brand-600">
          NT$ {profile.hourlyRate}
          <span className="text-sm font-normal text-slate-500"> / 小時</span>
        </p>
        <h2 className="font-semibold">可預約時段</h2>
        {slots.length === 0 ? (
          <p className="text-sm text-slate-500">老師目前沒有開放時段。</p>
        ) : viewer?.role === "STUDENT" ? (
          <BookingForm slots={slots} />
        ) : (
          <>
            <ul className="space-y-1 text-sm text-slate-700">
              {slots.map((s) => (
                <li key={s.id}>{s.label}</li>
              ))}
            </ul>
            {!viewer && (
              <Link href="/login" className="btn-primary w-full">
                登入學生帳號後預約
              </Link>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
