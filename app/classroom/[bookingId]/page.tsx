import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { createRoomToken, getLivekitUrl } from "@/lib/livekit";
import { requireUser } from "@/lib/session";
import { classroomWindow, formatDateTime, formatRange } from "@/lib/time";
import { HudPanel } from "@/components/hud";
import { Classroom } from "./classroom";

export const dynamic = "force-dynamic";

export default async function ClassroomPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const user = await requireUser("STUDENT", "TEACHER");

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      slot: true,
      teacher: { select: { name: true } },
      student: { select: { name: true } },
    },
  });
  // 只有這堂課的老師與學生可以進教室
  if (
    !booking ||
    (booking.studentId !== user.id && booking.teacherId !== user.id)
  )
    notFound();

  const { startAt, endAt } = booking.slot;
  const { opensAt, closesAt } = classroomWindow(startAt, endAt);
  const now = new Date();

  let blocked: string | null = null;
  if (booking.status !== "CONFIRMED") blocked = "這堂課已經取消了。";
  else if (now < opensAt)
    blocked = `教室將於 ${formatDateTime(opensAt)} 開放。`;
  else if (now > closesAt) blocked = "這堂課已經結束了。";

  const title = `${formatRange(startAt, endAt)}｜老師 ${booking.teacher.name} × 學生 ${booking.student.name}`;

  if (blocked) {
    return (
      <HudPanel
        index="--"
        title="CLASSROOM"
        sub="教室未開放"
        className="mx-auto max-w-lg"
        footer={<span>ACCESS WINDOW // T-10 MIN ~ T+15 MIN</span>}
      >
        <div className="space-y-4 text-center">
          <p className="font-mono-num text-sm text-slate-500">{title}</p>
          <p className="text-lg font-bold text-slate-900">{blocked}</p>
          <Link href="/dashboard" className="btn-secondary">
            回到我的課程
          </Link>
        </div>
      </HudPanel>
    );
  }

  const token = await createRoomToken({
    roomName: `booking-${booking.id}`,
    identity: user.id,
    name: `${user.name}（${user.role === "TEACHER" ? "老師" : "學生"}）`,
    // token 只在教室開放期間可用來加入
    ttlSeconds: Math.max(
      60,
      Math.ceil((closesAt.getTime() - now.getTime()) / 1000),
    ),
  });

  return <Classroom serverUrl={getLivekitUrl()} token={token} title={title} />;
}
