import type { TeacherStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/time";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { ReviewButtons } from "./review-buttons";

export const dynamic = "force-dynamic";

const FILTERS: { value: TeacherStatus; label: string }[] = [
  { value: "PENDING", label: "待審核" },
  { value: "APPROVED", label: "已核准" },
  { value: "REJECTED", label: "未通過" },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireUser("ADMIN");
  const { status: rawStatus } = await searchParams;
  const status = FILTERS.find((f) => f.value === rawStatus)?.value ?? "PENDING";

  const [teachers, counts] = await Promise.all([
    db.teacherProfile.findMany({
      where: { status },
      include: { user: { select: { id: true, name: true, email: true, createdAt: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.teacherProfile.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: TeacherStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">老師審核</h1>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <a
            key={f.value}
            href={`/admin?status=${f.value}`}
            className={f.value === status ? "btn-primary" : "btn-secondary"}
          >
            {f.label}（{countOf(f.value)}）
          </a>
        ))}
      </div>

      {teachers.length === 0 ? (
        <p className="card text-center text-sm text-slate-500">沒有資料。</p>
      ) : (
        <ul className="space-y-4">
          {teachers.map((t) => (
            <li key={t.id} className="card space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold">{t.user.name}</h2>
                <TeacherStatusBadge status={t.status} />
                <span className="text-sm text-slate-500">{t.user.email}</span>
                <span className="ml-auto text-xs text-slate-400">
                  註冊於 {formatDateTime(t.user.createdAt)}
                </span>
              </div>
              {t.headline ? (
                <dl className="grid gap-2 text-sm sm:grid-cols-[100px_1fr]">
                  <dt className="text-slate-500">一句話介紹</dt>
                  <dd>{t.headline}</dd>
                  <dt className="text-slate-500">科目</dt>
                  <dd>{t.subjects.join("、")}</dd>
                  <dt className="text-slate-500">時薪</dt>
                  <dd>NT$ {t.hourlyRate}</dd>
                  <dt className="text-slate-500">自我介紹</dt>
                  <dd className="whitespace-pre-line">{t.bio}</dd>
                  <dt className="text-slate-500">學經歷</dt>
                  <dd className="whitespace-pre-line">{t.education || "—"}</dd>
                </dl>
              ) : (
                <p className="text-sm text-slate-500">老師尚未填寫個人檔案。</p>
              )}
              <ReviewButtons userId={t.user.id} status={t.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
