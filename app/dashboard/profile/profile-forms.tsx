"use client";

import { useActionState } from "react";
import { updateStudentProfile, updateTeacherProfile } from "@/app/actions/profile";
import { FormMessage, SubmitButton } from "@/components/form";
import { SUBJECTS } from "@/lib/subjects";

export function TeacherProfileForm({
  defaults,
}: {
  defaults: {
    name: string;
    headline: string;
    bio: string;
    education: string;
    hourlyRate: number | "";
    subjects: string[];
  };
}) {
  const [state, action] = useActionState(updateTeacherProfile, undefined);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            姓名
          </label>
          <input id="name" name="name" defaultValue={defaults.name} required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="hourlyRate">
            時薪（新台幣）
          </label>
          <input
            id="hourlyRate"
            name="hourlyRate"
            type="number"
            min={100}
            max={10000}
            step={50}
            defaultValue={defaults.hourlyRate}
            required
            className="input"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="headline">
          一句話介紹
        </label>
        <input
          id="headline"
          name="headline"
          defaultValue={defaults.headline}
          maxLength={80}
          required
          placeholder="例如：台大數學系，專攻國高中數學，學測 15 級分"
          className="input"
        />
      </div>
      <fieldset>
        <legend className="label">教授科目（最多 5 個）</legend>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <label
              key={s}
              className="chamfer-btn cursor-pointer border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-600 has-[:checked]:border-sky-600 has-[:checked]:bg-sky-600 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-600"
            >
              <input
                type="checkbox"
                name="subjects"
                value={s}
                defaultChecked={defaults.subjects.includes(s)}
                className="sr-only"
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="bio">
          自我介紹
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={6}
          defaultValue={defaults.bio}
          maxLength={2000}
          required
          placeholder="教學風格、上課方式、適合的學生…"
          className="input"
        />
      </div>
      <div>
        <label className="label" htmlFor="education">
          學經歷（選填）
        </label>
        <textarea
          id="education"
          name="education"
          rows={3}
          defaultValue={defaults.education}
          maxLength={500}
          className="input"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary px-8">儲存</SubmitButton>
    </form>
  );
}

export function StudentProfileForm({
  defaults,
}: {
  defaults: { name: string; grade: string; goals: string; parentContact: string };
}) {
  const [state, action] = useActionState(updateStudentProfile, undefined);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            姓名
          </label>
          <input id="name" name="name" defaultValue={defaults.name} required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="grade">
            年級
          </label>
          <input
            id="grade"
            name="grade"
            defaultValue={defaults.grade}
            placeholder="例如：高二"
            className="input"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="goals">
          學習目標
        </label>
        <textarea
          id="goals"
          name="goals"
          rows={4}
          defaultValue={defaults.goals}
          maxLength={1000}
          className="input"
        />
      </div>
      <div>
        <label className="label" htmlFor="parentContact">
          家長聯絡方式（選填）
        </label>
        <input
          id="parentContact"
          name="parentContact"
          defaultValue={defaults.parentContact}
          className="input"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary px-8">儲存</SubmitButton>
    </form>
  );
}
