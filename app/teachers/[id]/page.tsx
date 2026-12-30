import Link from "next/link";
import { notFound } from "next/navigation";
import { HudDivider, HudEmpty, HudLabel, HudPanel, HudTag } from "@/components/hud";
import { TeacherPhoto } from "@/components/teacher-photo";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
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
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <HudPanel
        index="01"
        title="TUTOR PROFILE"
        sub="老師介紹"
        action={profile.status !== "APPROVED" && <TeacherStatusBadge status={profile.status} />}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <TeacherPhoto
              userId={teacher.id}
              name={teacher.name}
              photoUpdatedAt={profile.photoUpdatedAt}
              className="h-24 w-24 sm:h-28 sm:w-28"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{teacher.name}</h1>
              <p className="mt-1 text-slate-600">{profile.headline}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {profile.subjects.map((s) => (
                  <HudTag key={s}>{s}</HudTag>
                ))}
              </div>
            </div>
          </div>
          <HudDivider />
          {(profile.highSchool || profile.university || profile.gsatScore) && (
            <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[96px_1fr]">
              {(
                [
                  ["大學", profile.university],
                  ["高中", profile.highSchool],
                  ["學測", profile.gsatScore],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="font-hud text-xs font-bold tracking-wider text-sky-700 sm:pt-0.5">{k}</dt>
                    <dd className="text-slate-800">{v}</dd>
                  </div>
                ))}
            </dl>
          )}
          <div className="space-y-2">
            <HudLabel code="FEATURE">教學特色</HudLabel>
            <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{profile.bio}</p>
          </div>
          {profile.education && (
            <div className="space-y-2">
              <HudLabel code="BACKGROUND">其他經歷</HudLabel>
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{profile.education}</p>
            </div>
          )}
        </div>
      </HudPanel>

      <HudPanel
        index="02"
        title="BOOKING"
        sub="預約"
        footer={
          <>
            <span>OPEN SLOTS</span>
            <span className="font-mono-num">{String(slots.length).padStart(2, "0")}</span>
          </>
        }
      >
        <div className="space-y-4">
          <p>
            <span className="font-mono-num text-3xl font-bold text-sky-700">NT${profile.hourlyRate}</span>
            <span className="text-sm text-slate-500"> / 小時</span>
          </p>
          <HudLabel code="SLOTS">可預約時段（台灣時間）</HudLabel>
          {slots.length === 0 ? (
            <HudEmpty>老師目前沒有開放時段。</HudEmpty>
          ) : viewer?.role === "STUDENT" ? (
            <BookingForm slots={slots} />
          ) : (
            <>
              <ul className="space-y-1 font-mono-num text-sm text-slate-700">
                {slots.map((s) => (
                  <li key={s.id} className="border-l-2 border-slate-300 pl-2">
                    {s.label}
                  </li>
                ))}
              </ul>
              {!viewer && (
                <Link href="/login" className="btn-primary w-full">
                  登入學生帳號後預約
                </Link>
              )}
            </>
          )}
        </div>
      </HudPanel>
    </div>
  );
}
