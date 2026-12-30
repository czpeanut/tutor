import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { HudCard, HudEmpty, HudPanel, HudTag } from "@/components/hud";
import { TeacherPhoto } from "@/components/teacher-photo";
import { db } from "@/lib/db";
import { SUBJECTS } from "@/lib/subjects";

export const dynamic = "force-dynamic";

export default async function TeachersPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; q?: string }>;
}) {
  const { subject, q } = await searchParams;
  const keyword = q?.trim();

  const where: Prisma.TeacherProfileWhereInput = {
    status: "APPROVED",
    ...(subject ? { subjects: { has: subject } } : {}),
    ...(keyword
      ? {
          OR: [
            { headline: { contains: keyword, mode: "insensitive" } },
            { bio: { contains: keyword, mode: "insensitive" } },
            { university: { contains: keyword, mode: "insensitive" } },
            { highSchool: { contains: keyword, mode: "insensitive" } },
            { user: { name: { contains: keyword, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const teachers = await db.teacherProfile.findMany({
    where,
    select: {
      id: true,
      headline: true,
      hourlyRate: true,
      subjects: true,
      university: true,
      photoUpdatedAt: true,
      user: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <HudPanel
      index="01"
      title="TUTOR INDEX"
      sub="找老師"
      footer={
        <>
          <span>MATCH ENGINE // 僅列出已審核老師</span>
          <span className="font-mono-num">{String(teachers.length).padStart(2, "0")} RESULTS</span>
        </>
      }
    >
      <form className="mb-5 flex flex-wrap gap-2">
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
          placeholder="搜尋老師姓名、學校或介紹"
          className="input min-w-40 flex-1"
        />
        <button className="btn-primary">搜尋</button>
      </form>

      {teachers.length === 0 ? (
        <HudEmpty>目前沒有符合條件的老師。</HudEmpty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {teachers.map((t) => (
            <li key={t.id}>
              <Link href={`/teachers/${t.user.id}`} className="group block h-full">
                <HudCard className="flex h-full gap-3 transition-colors group-hover:bg-sky-50/60">
                  <TeacherPhoto
                    userId={t.user.id}
                    name={t.user.name}
                    photoUpdatedAt={t.photoUpdatedAt}
                    className="h-16 w-16"
                  />
                  <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-sky-700">{t.user.name}</h3>
                    <span className="shrink-0 text-right">
                      <span className="font-mono-num text-lg font-bold text-sky-700">NT${t.hourlyRate}</span>
                      <span className="text-xs text-slate-500"> / 小時</span>
                    </span>
                  </div>
                  {t.university && <p className="text-xs font-bold text-orange-700">{t.university}</p>}
                  <p className="mt-1 text-sm text-slate-600">{t.headline}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.subjects.map((s) => (
                      <HudTag key={s}>{s}</HudTag>
                    ))}
                  </div>
                  </div>
                </HudCard>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </HudPanel>
  );
}
