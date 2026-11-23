import Link from "next/link";
import type { Prisma } from "@prisma/client";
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
            { user: { name: { contains: keyword, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const teachers = await db.teacherProfile.findMany({
    where,
    include: { user: { select: { id: true, name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">找老師</h1>

      <form className="flex flex-wrap gap-2">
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
          placeholder="搜尋老師姓名或介紹"
          className="input min-w-0 flex-1"
        />
        <button className="btn-primary">搜尋</button>
      </form>

      {teachers.length === 0 ? (
        <p className="card text-center text-slate-500">目前沒有符合條件的老師。</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {teachers.map((t) => (
            <li key={t.id}>
              <Link href={`/teachers/${t.user.id}`} className="card block h-full hover:border-brand-500">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{t.user.name}</h2>
                  <span className="shrink-0 font-semibold text-brand-600">NT$ {t.hourlyRate} / 小時</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{t.headline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.subjects.map((s) => (
                    <span key={s} className="badge bg-brand-50 text-brand-700">
                      {s}
                    </span>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
