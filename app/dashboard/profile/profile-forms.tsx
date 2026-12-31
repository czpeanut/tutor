"use client";

import { useActionState, useState } from "react";
import { updateStudentProfile, updateTeacherProfile } from "@/app/actions/profile";
import { FormMessage, SubmitButton } from "@/components/form";
import { SUGGESTED_RATES } from "@/lib/pricing";
import { SUBJECTS } from "@/lib/subjects";

const PHOTO_SIZE = 600;

/** 照片欄：選好照片後在瀏覽器裁成正方形、縮成 600px JPEG 再上傳 */
function PhotoField({ currentUrl }: { currentUrl: string | null }) {
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("請選擇圖片檔");
      e.target.value = "";
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.min(PHOTO_SIZE, side);
      canvas
        .getContext("2d")!
        .drawImage(
          bitmap,
          (bitmap.width - side) / 2,
          (bitmap.height - side) / 2,
          side,
          side,
          0,
          0,
          canvas.width,
          canvas.height,
        );
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
      if (!blob) throw new Error("toBlob failed");
      const resized = new File([blob], "photo.jpg", { type: "image/jpeg" });
      const dt = new DataTransfer();
      dt.items.add(resized);
      e.target.files = dt.files;
      setPreview(URL.createObjectURL(resized));
    } catch {
      // 瀏覽器讀不了這張圖（例如 iPhone 的 HEIC）
      setError("這張照片讀不出來，請改用 JPG 或 PNG");
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="h-24 w-24 shrink-0 overflow-hidden border-2 border-sky-600/30 bg-sky-50">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="照片預覽" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">尚未上傳</div>
        )}
      </div>
      <div className="space-y-1.5">
        <label className="btn-secondary cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-600">
          {preview ? "更換照片" : "選擇照片"}
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={!currentUrl}
            onChange={onChange}
            className="sr-only"
          />
        </label>
        <p className="text-xs text-slate-500">清楚的正面照，會自動裁成正方形。</p>
        {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
      </div>
    </div>
  );
}

/** 時薪欄：附建議值，點一下就填入 */
function HourlyRateField({ defaultValue }: { defaultValue: number | "" }) {
  const [value, setValue] = useState<string>(String(defaultValue));
  return (
    <>
      <input
        id="hourlyRate"
        name="hourlyRate"
        type="number"
        min={100}
        max={10000}
        step={50}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
        aria-describedby="hourlyRate-hint"
        className="input"
      />
      <div id="hourlyRate-hint" className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span>建議：</span>
        {SUGGESTED_RATES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setValue(String(s.rate))}
            className={`border px-2 py-0.5 font-bold transition-colors ${
              value === String(s.rate)
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100"
            }`}
          >
            {s.label} <span className="font-mono-num">NT${s.rate}</span>
          </button>
        ))}
        <span>／小時</span>
      </div>
    </>
  );
}

export function TeacherProfileForm({
  defaults,
  photoUrl,
}: {
  defaults: {
    name: string;
    phone: string;
    highSchool: string;
    university: string;
    gsatScore: string;
    headline: string;
    bio: string;
    education: string;
    address: string;
    hourlyRate: number | "";
    subjects: string[];
  };
  photoUrl: string | null;
}) {
  const [state, action] = useActionState(updateTeacherProfile, undefined);

  return (
    <form action={action} className="space-y-5">
      <fieldset className="space-y-4">
        <legend className="mb-3 font-hud text-xs font-bold tracking-wider text-sky-700">PROFILE // 公開資料</legend>
        <div>
          <span className="label">照片</span>
          <PhotoField currentUrl={photoUrl} />
        </div>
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
            <HourlyRateField defaultValue={defaults.hourlyRate} />
          </div>
          <div>
            <label className="label" htmlFor="highSchool">
              就讀高中
            </label>
            <input
              id="highSchool"
              name="highSchool"
              defaultValue={defaults.highSchool}
              maxLength={50}
              required
              placeholder="例如：建國中學"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="university">
              就讀大學（含科系）
            </label>
            <input
              id="university"
              name="university"
              defaultValue={defaults.university}
              maxLength={80}
              required
              placeholder="例如：台灣大學 數學系"
              className="input"
            />
          </div>
        </div>
        <fieldset>
          <legend className="label">教學科目（最多 5 個）</legend>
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
        <div>
          <label className="label" htmlFor="bio">
            教學特色
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={6}
            defaultValue={defaults.bio}
            maxLength={2000}
            required
            placeholder="教學風格、上課方式、擅長帶哪一類學生…"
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
            placeholder="家教或補習班經驗、競賽、證照；想展示學測成績也可以寫在這裡"
            className="input"
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-dashed border-slate-300 pt-5">
        <legend className="sr-only">不公開資料</legend>
        <div className="font-hud text-xs font-bold tracking-wider text-orange-700">
          PRIVATE // 不公開資料（只有平台管理員看得到）
        </div>
        <div>
          <label className="label" htmlFor="gsatScore">
            學測成績（不會公開揭露，如需展示需自行填寫在學經歷）
          </label>
          <input
            id="gsatScore"
            name="gsatScore"
            defaultValue={defaults.gsatScore}
            maxLength={100}
            required
            placeholder="例如：國文 14、英文 15、數學A 15、自然 14、社會 13"
            className="input"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="phone">
              電話
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={defaults.phone}
              maxLength={20}
              required
              placeholder="例如：0912-345-678"
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="address">
              通訊地址（選填）
            </label>
            <input
              id="address"
              name="address"
              autoComplete="street-address"
              defaultValue={defaults.address}
              maxLength={200}
              className="input"
            />
          </div>
        </div>
      </fieldset>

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
