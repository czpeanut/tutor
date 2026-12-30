import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { TeacherStatusBadge } from "@/components/teacher-status-badge";
import { HudPanel } from "@/components/hud";
import { StudentProfileForm, TeacherProfileForm } from "./profile-forms";

export default async function ProfilePage() {
  const user = await requireUser("STUDENT", "TEACHER");

  if (user.role === "TEACHER") {
    const profile = await db.teacherProfile.findUniqueOrThrow({ where: { userId: user.id } });
    return (
      <HudPanel
        index="01"
        title="TUTOR PROFILE"
        sub="老師個人檔案"
        action={
          <div className="flex items-center gap-3">
            <TeacherStatusBadge status={profile.status} />
            <Link href={`/teachers/${user.id}`} className="btn-secondary px-3 py-1 text-xs">
              預覽公開頁面
            </Link>
          </div>
        }
        footer={<span>PROFILE // 修改後若未通過審核會自動重新送審</span>}
      >
        <TeacherProfileForm
          defaults={{
            name: user.name,
            phone: profile.phone,
            highSchool: profile.highSchool,
            university: profile.university,
            gsatScore: profile.gsatScore,
            headline: profile.headline,
            bio: profile.bio,
            education: profile.education,
            address: profile.address,
            hourlyRate: profile.hourlyRate || "",
            subjects: profile.subjects,
          }}
          photoUrl={
            profile.photoUpdatedAt ? `/teachers/${user.id}/photo?v=${profile.photoUpdatedAt.getTime()}` : null
          }
        />
      </HudPanel>
    );
  }

  const profile = await db.studentProfile.findUnique({ where: { userId: user.id } });
  return (
    <HudPanel index="01" title="STUDENT PROFILE" sub="學生個人檔案" footer={<span>PROFILE // 只有你預約的老師看得到</span>}>
      <StudentProfileForm
        defaults={{
          name: user.name,
          grade: profile?.grade ?? "",
          goals: profile?.goals ?? "",
          parentContact: profile?.parentContact ?? "",
        }}
      />
    </HudPanel>
  );
}
