import "server-only";
import { BRAND } from "./brand";
import { siteUrl, type Mail } from "./mail";
import { CLASSROOM_OPEN_BEFORE_MS, formatRange } from "./time";

type Person = { name: string; email: string };
type Lesson = { startAt: Date; endAt: Date; note?: string };

const SIGNATURE = `\n\n— ${BRAND.full}`;
const OPEN_MINUTES = CLASSROOM_OPEN_BEFORE_MS / 60000;

export function bookingCreatedMails(teacher: Person, student: Person, lesson: Lesson): Mail[] {
  const when = formatRange(lesson.startAt, lesson.endAt);
  const note = lesson.note ? `\n學生留言：${lesson.note}` : "";
  return [
    {
      to: teacher.email,
      subject: `新預約：${student.name}（${when}）`,
      text:
        `${teacher.name} 老師您好：\n\n` +
        `${student.name} 預約了您的課程。\n\n` +
        `時間：${when}${note}\n\n` +
        `上課前 ${OPEN_MINUTES} 分鐘可以從「我的課程」進入教室：\n${siteUrl("/dashboard")}` +
        SIGNATURE,
    },
    {
      to: student.email,
      subject: `預約成功：${teacher.name} 老師（${when}）`,
      text:
        `${student.name} 您好：\n\n` +
        `您已成功預約 ${teacher.name} 老師的課程。\n\n` +
        `時間：${when}\n\n` +
        `上課前 ${OPEN_MINUTES} 分鐘可以從「我的課程」進入教室：\n${siteUrl("/dashboard")}\n\n` +
        `開始上課前都可以在同一頁取消預約。` +
        SIGNATURE,
    },
  ];
}

export function bookingCancelledMail(
  recipient: Person,
  cancelledBy: Person & { isTeacher: boolean },
  lesson: Lesson,
): Mail {
  const when = formatRange(lesson.startAt, lesson.endAt);
  const who = cancelledBy.isTeacher ? `${cancelledBy.name} 老師` : `學生 ${cancelledBy.name}`;
  const next = cancelledBy.isTeacher
    ? `可以到「找老師」預約其他時段：\n${siteUrl("/teachers")}`
    : `這個時段已重新開放給其他學生預約。`;
  return {
    to: recipient.email,
    subject: `課程已取消（${when}）`,
    text: `${recipient.name} 您好：\n\n${who} 取消了 ${when} 的課程。\n\n${next}` + SIGNATURE,
  };
}

export function teacherReviewedMail(teacher: Person, approved: boolean): Mail {
  return approved
    ? {
        to: teacher.email,
        subject: "老師資格審核通過",
        text:
          `${teacher.name} 老師您好：\n\n` +
          `您的老師資格已審核通過，學生現在可以在「找老師」看到您。\n\n` +
          `請到「開課時段」新增可以上課的時間：\n${siteUrl("/dashboard/slots")}` +
          SIGNATURE,
      }
    : {
        to: teacher.email,
        subject: "老師資格審核未通過",
        text:
          `${teacher.name} 老師您好：\n\n` +
          `您的老師資格這次沒有通過審核。修改個人檔案後會自動重新送審：\n` +
          `${siteUrl("/dashboard/profile")}` +
          SIGNATURE,
      };
}
