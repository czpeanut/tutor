"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form";

export function SubmitButton({
  children,
  className = "btn-primary",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "處理中…" : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state?.error) {
    return (
      <p className="border border-l-4 border-rose-200 border-l-rose-600 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">
        {state.error}
      </p>
    );
  }
  if (state?.success) {
    return (
      <p className="border border-l-4 border-emerald-200 border-l-emerald-600 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
        {state.success}
      </p>
    );
  }
  return null;
}
