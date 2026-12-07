import type { TeacherStatus } from "@prisma/client";
import { HudTag, type Tone } from "./hud";

const STYLES: Record<TeacherStatus, { label: string; tone: Tone }> = {
  PENDING: { label: "審核中", tone: "orange" },
  APPROVED: { label: "已核准", tone: "emerald" },
  REJECTED: { label: "未通過", tone: "rose" },
};

export function TeacherStatusBadge({ status }: { status: TeacherStatus }) {
  const { label, tone } = STYLES[status];
  return <HudTag tone={tone}>{label}</HudTag>;
}
