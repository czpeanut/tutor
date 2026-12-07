"use client";

import { useActionState } from "react";
import { bookSlot } from "@/app/actions/bookings";
import { FormMessage, SubmitButton } from "@/components/form";

export function BookingForm({ slots }: { slots: { id: string; label: string }[] }) {
  const [state, action] = useActionState(bookSlot, undefined);

  return (
    <form action={action} className="space-y-3">
      <fieldset className="max-h-72 space-y-1 overflow-y-auto">
        {slots.map((s, i) => (
          <label
            key={s.id}
            className="flex cursor-pointer items-center gap-2 border border-l-4 border-slate-300 border-l-slate-300 bg-white px-3 py-2 font-mono-num text-sm has-[:checked]:border-sky-600 has-[:checked]:bg-sky-50 has-[:checked]:font-bold has-[:checked]:text-sky-800"
          >
            <input
              type="radio"
              name="slotId"
              value={s.id}
              defaultChecked={i === 0}
              required
              className="accent-sky-600"
            />
            {s.label}
          </label>
        ))}
      </fieldset>
      <div>
        <label className="label" htmlFor="note">
          想跟老師說的話（選填）
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          className="input"
          placeholder="例如：高二數學，想加強三角函數"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">確認預約</SubmitButton>
    </form>
  );
}
