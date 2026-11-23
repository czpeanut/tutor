"use client";

import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import { FormMessage, SubmitButton } from "@/components/form";

export function RegisterForm({ role }: { role: "STUDENT" | "TEACHER" }) {
  const [state, action] = useActionState(register, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="role" value={role} />
      <div>
        <label className="label" htmlFor="name">
          {role === "TEACHER" ? "姓名（會顯示在老師頁面）" : "姓名"}
        </label>
        <input id="name" name="name" required className="input" autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">
          密碼（至少 8 個字元）
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="input"
          autoComplete="new-password"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">
        {role === "TEACHER" ? "註冊成為老師" : "註冊成為學生"}
      </SubmitButton>
    </form>
  );
}
