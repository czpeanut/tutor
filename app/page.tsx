import Link from "next/link";

const STEPS = [
  { title: "找到適合的老師", body: "依科目、價格瀏覽經過審核的老師，看完介紹再決定。" },
  { title: "預約上課時段", body: "老師公開可上課的時間，挑一個你方便的時段就完成預約。" },
  { title: "網頁直接上課", body: "時間到了從「我的課程」進教室，免安裝，視訊、螢幕分享、聊天都有。" },
];

export default function HomePage() {
  return (
    <div className="space-y-16 py-8">
      <section className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          一對一線上家教，打開瀏覽器就能上課
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          學生找老師、老師開課，預約後直接在網頁上視訊教學。
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/teachers" className="btn-primary px-6 py-3 text-base">
            開始找老師
          </Link>
          <Link href="/register?role=teacher" className="btn-secondary px-6 py-3 text-base">
            我想當老師
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="card">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
              {i + 1}
            </div>
            <h2 className="font-semibold text-slate-900">{step.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{step.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
