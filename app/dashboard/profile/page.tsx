import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { StudentProfileForm, TeacherProfileForm } from "./profile-forms";

export default async function ProfilePage() {
  const user = await requireUser("STUDENT", "TEACHER");

  if (user.role === "TEACHER") {
    const profile = await db.teacherProfile.findUniqueOrThrow({ where: { userId: user.id } });
    return (
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold">老師個人檔案</h1>
          <TeacherStatusBadge status={profile.status} />
          <Link href={`/teachers/${user.id}`} className="ml-auto text-sm text-brand-600 hover:underline">
            預覽公開頁面
          </Link>
        </div>
        <TeacherProfileForm
          defaults={{
            name: user.name,
            headline: profile.headline,
            bio: profile.bio,
            education: profile.education,
            hourlyRate: profile.hourlyRate || "",
            subjects: profile.subjects,
          }}
        />
      </div>
    );
  }

  const profile = await db.studentProfile.findUnique({ where: { userId: user.id } });
  return (
    <div className="card space-y-4">
      <h1 className="text-xl font-bold">學生個人檔案</h1>
      <StudentProfileForm
        defaults={{
          name: user.name,
          grade: profile?.grade ?? "",
          goals: profile?.goals ?? "",
          parentContact: profile?.parentContact ?? "",
        }}
      />
    </div>
  );
}
