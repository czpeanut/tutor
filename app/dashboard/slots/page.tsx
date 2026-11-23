import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatRange } from "@/lib/time";
import { DeleteSlotButton, NewSlotForm } from "./slot-forms";

export const dynamic = "force-dynamic";

export default async function SlotsPage() {
  const user = await requireUser("TEACHER");
  const slots = await db.timeSlot.findMany({
    where: { teacherId: user.id, endAt: { gt: new Date() } },
    include: {
      bookings: {
        where: { status: "CONFIRMED" },
        include: { student: { select: { name: true } } },
      },
    },
    orderBy: { startAt: "asc" },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="card h-fit">
        <h1 className="mb-4 text-lg font-semibold">新增可上課時段</h1>
        <NewSlotForm />
      </div>
      <div className="card p-0">
        <h2 className="px-6 pt-6 text-lg font-semibold">未來時段</h2>
        {slots.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">還沒有開放任何時段。</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {slots.map((slot) => {
              const booking = slot.bookings[0];
              return (
                <li key={slot.id} className="flex items-center gap-4 px-6 py-3 text-sm">
                  <span className="flex-1">{formatRange(slot.startAt, slot.endAt)}</span>
                  {booking ? (
                    <span className="badge bg-brand-100 text-brand-700">
                      已被 {booking.student.name} 預約
                    </span>
                  ) : (
                    <>
                      <span className="badge bg-slate-100 text-slate-600">開放中</span>
                      <DeleteSlotButton slotId={slot.id} />
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
