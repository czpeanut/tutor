import { cx } from "./hud";

/** 老師大頭照；沒有照片時顯示姓名第一個字 */
export function TeacherPhoto({
  userId,
  name,
  photoUpdatedAt,
  className,
}: {
  userId: string;
  name: string;
  photoUpdatedAt: Date | null;
  className?: string;
}) {
  const box = cx("shrink-0 overflow-hidden border-2 border-sky-600/30 bg-sky-50", className);
  if (!photoUpdatedAt) {
    return (
      <div className={cx(box, "flex items-center justify-center text-2xl font-bold text-sky-700")} aria-hidden>
        {name.slice(0, 1)}
      </div>
    );
  }
  return (
    <div className={box}>
      {/* 照片從自己的路由讀出，不經過 next/image 的縮圖服務 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/teachers/${userId}/photo?v=${photoUpdatedAt.getTime()}`}
        alt={`${name} 的照片`}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
