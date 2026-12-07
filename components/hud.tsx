// Light Crysis HUD 共用元件（樣式在 app/globals.css，規則見 docs/DESIGN.md）
import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";

export type Tone = "sky" | "emerald" | "orange" | "violet" | "rose" | "slate";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// Tailwind 要看得到完整類別名稱，所以逐一列出
const EDGE: Record<Tone, string> = {
  sky: "border-l-sky-600",
  emerald: "border-l-emerald-600",
  orange: "border-l-orange-600",
  violet: "border-l-violet-600",
  rose: "border-l-rose-600",
  slate: "border-l-slate-400",
};
const TAG: Record<Tone, string> = {
  sky: "bg-sky-100 text-sky-800",
  emerald: "bg-emerald-100 text-emerald-800",
  orange: "bg-orange-100 text-orange-800",
  violet: "bg-violet-100 text-violet-800",
  rose: "bg-rose-100 text-rose-700",
  slate: "bg-slate-200 text-slate-600",
};
const TEXT: Record<Tone, string> = {
  sky: "text-sky-700",
  emerald: "text-emerald-700",
  orange: "text-orange-700",
  violet: "text-violet-700",
  rose: "text-rose-700",
  slate: "text-slate-600",
};

/** 雷達旋轉品牌標誌 */
export function BrandMark({ sub }: { sub?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
        <svg className="radar-spin h-9 w-9" viewBox="0 0 36 36" aria-hidden>
          <circle cx="18" cy="18" r="15" fill="none" stroke="#0284C7" strokeWidth="2" strokeDasharray="16 6 5 6" />
        </svg>
        <span className="absolute text-xs font-bold text-slate-900">{BRAND.mark}</span>
      </div>
      <div>
        <div className="text-lg leading-none font-bold tracking-wider text-slate-900">
          {BRAND.name}
          <span className="text-sky-600">{BRAND.accent}</span>
        </div>
        {sub && <div className="text-[10px] font-medium text-slate-500">{sub}</div>}
      </div>
    </div>
  );
}

/** 主面板：左上「SELECT 01」標籤＋標題列＋斜紋頁尾 */
export function HudPanel({
  index,
  title,
  sub,
  action,
  footer,
  children,
  className,
  bodyClassName,
}: {
  index: string;
  title: string;
  sub?: string;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cx(
        "animate-hud flex min-w-0 flex-col overflow-hidden border-2 border-sky-600/35 bg-white/95 shadow-xl shadow-sky-900/10",
        className,
      )}
    >
      <div className="flex items-stretch border-b-2 border-sky-600/30">
        <div className="select-badge flex w-16 shrink-0 flex-col justify-center bg-sky-600 px-3 py-2 text-white">
          <span className="font-hud text-[9px] font-bold tracking-widest opacity-80">SELECT</span>
          <span className="font-hud text-xl leading-none font-bold">{index}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 px-4 py-2">
          <h2 className="font-hud text-sm font-bold tracking-wider text-slate-900 sm:text-base">
            {title}
            {sub && (
              <span className="text-slate-500">
                {" // "}
                {sub}
              </span>
            )}
          </h2>
          {action}
        </div>
      </div>
      <div className={cx("flex-1 p-4 sm:p-5", bodyClassName)}>{children}</div>
      <div className="hud-hatch-bar flex items-center justify-between gap-3 px-4 py-1.5 font-hud text-[10px] font-bold tracking-wider text-slate-600">
        {footer ?? <span>TUTOR_HUD // LIVE CLASSROOM ENGINE</span>}
      </div>
    </section>
  );
}

/** 小卡：左側色條＋斜切角 */
export function HudCard({
  tone = "sky",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("chamfer-card border border-l-4 border-slate-300 bg-white p-3 sm:p-4", EDGE[tone], className)}>
      {children}
    </div>
  );
}

/** 小標籤（狀態、科目） */
export function HudTag({ tone = "sky", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("badge", TAG[tone])}>{children}</span>;
}

/** 指令橫幅（橘色 DIRECTIVE） */
export function Directive({
  label = "DIRECTIVE",
  children,
  action,
}: {
  label?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="chamfer-card flex flex-wrap items-center justify-between gap-2 border border-l-4 border-orange-300 border-l-orange-600 bg-orange-50/80 px-3 py-2">
      <div className="flex items-center gap-2 text-sm">
        <span className="shrink-0 bg-orange-600 px-2 py-0.5 font-hud text-[10px] font-bold tracking-wider text-white">
          {label}
        </span>
        <span className="font-bold text-slate-800">{children}</span>
      </div>
      {action}
    </div>
  );
}

/** 區塊小標：英文代號 // 中文 */
export function HudLabel({
  code,
  children,
  tone = "sky",
}: {
  code: string;
  children?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div className={cx("font-hud text-xs font-bold tracking-wider", TEXT[tone])}>
      {code}
      {children && (
        <>
          {" // "}
          {children}
        </>
      )}
    </div>
  );
}

/** 數字指標 */
export function HudStat({
  code,
  label,
  value,
  tone = "sky",
}: {
  code: string;
  label: string;
  value: number | string;
  tone?: Tone;
}) {
  return (
    <HudCard tone={tone}>
      <HudLabel code={code} tone={tone}>
        {label}
      </HudLabel>
      <p className="mt-1 font-mono-num text-3xl font-bold text-slate-900">{value}</p>
    </HudCard>
  );
}

/** 空狀態：細格底＋虛線框 */
export function HudEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="hud-grid-20 flex min-h-28 items-center justify-center border-2 border-dashed border-sky-600/30 px-4 py-6 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export const HudDivider = () => <div className="hud-divider" />;
