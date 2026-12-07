"use client";

import { useActionState, useTransition } from "react";
import { createSlots, deleteSlot } from "@/app/actions/slots";
import { FormMessage, SubmitButton } from "@/components/form";

export function NewSlotForm() {
  const [state, action] = useActionState(createSlots, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="date">
          日期
        </label>
        <input id="date" name="date" type="date" required className="input" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="time">
            開始時間
          </label>
          <input id="time" name="time" type="time" step={300} required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="duration">
            長度
          </label>
          <select id="duration" name="duration" defaultValue="60" className="input">
            <option value="30">30 分鐘</option>
            <option value="60">60 分鐘</option>
            <option value="90">90 分鐘</option>
            <option value="120">120 分鐘</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="repeatWeeks">
          每週重複
        </label>
        <select id="repeatWeeks" name="repeatWeeks" defaultValue="1" className="input">
          <option value="1">不重複</option>
          {[2, 4, 8, 12].map((n) => (
            <option key={n} value={n}>
              連續 {n} 週
            </option>
          ))}
        </select>
      </div>
      <p className="font-hud text-xs font-bold tracking-wider text-slate-500">TZ // 台灣時間 UTC+8</p>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">新增時段</SubmitButton>
    </form>
  );
}

export function DeleteSlotButton({ slotId }: { slotId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="btn-danger px-3 py-1 text-xs"
      disabled={pending}
      onClick={() => startTransition(() => deleteSlot(slotId))}
    >
      刪除
    </button>
  );
}
