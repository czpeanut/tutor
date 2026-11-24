"use client";

import type { TeacherStatus } from "@prisma/client";
import { useTransition } from "react";
import { setTeacherStatus } from "@/app/actions/admin";

export function ReviewButtons({ userId, status }: { userId: string; status: TeacherStatus }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      {status !== "APPROVED" && (
        <button
          className="btn-primary"
          disabled={pending}
          onClick={() => startTransition(() => setTeacherStatus(userId, "APPROVED"))}
        >
          核准
        </button>
      )}
      {status !== "REJECTED" && (
        <button
          className="btn-danger"
          disabled={pending}
          onClick={() => startTransition(() => setTeacherStatus(userId, "REJECTED"))}
        >
          {status === "APPROVED" ? "停權" : "退件"}
        </button>
      )}
    </div>
  );
}
