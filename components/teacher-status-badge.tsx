import type { TeacherStatus } from "@prisma/client";

const STYLES: Record<TeacherStatus, { label: string; className: string }> = {
  PENDING: { label: "審核中", className: "bg-amber-100 text-amber-800" },
  APPROVED: { label: "已核准", className: "bg-green-100 text-green-800" },
  REJECTED: { label: "未通過", className: "bg-red-100 text-red-700" },
};

export function TeacherStatusBadge({ status }: { status: TeacherStatus }) {
  const { label, className } = STYLES[status];
  return <span className={`badge ${className}`}>{label}</span>;
}
