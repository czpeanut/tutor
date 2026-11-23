// 平台只服務台灣，所有時間一律以台北時間（UTC+8，無日光節約）輸入與顯示

const TZ = "Asia/Taipei";

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatTime(date: Date) {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatRange(start: Date, end: Date) {
  return `${formatDateTime(start)} – ${formatTime(end)}`;
}

// 把 <input type="date"> 與 <input type="time"> 的值視為台北時間轉成 Date
export function parseTaipei(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(`${date}T${time}:00+08:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// 教室開放時間：上課前 10 分鐘到下課後 15 分鐘
export const CLASSROOM_OPEN_BEFORE_MS = 10 * 60 * 1000;
export const CLASSROOM_CLOSE_AFTER_MS = 15 * 60 * 1000;

export function classroomWindow(startAt: Date, endAt: Date) {
  return {
    opensAt: new Date(startAt.getTime() - CLASSROOM_OPEN_BEFORE_MS),
    closesAt: new Date(endAt.getTime() + CLASSROOM_CLOSE_AFTER_MS),
  };
}

export function isClassroomOpen(startAt: Date, endAt: Date, now = new Date()) {
  const { opensAt, closesAt } = classroomWindow(startAt, endAt);
  return now >= opensAt && now <= closesAt;
}
