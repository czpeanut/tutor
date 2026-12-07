import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { formatRange } from "@/lib/time";
import { HudEmpty, HudPanel, HudTag } from "@/components/hud";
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

  const booked = slots.filter((s) => s.bookings.length > 0).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <HudPanel index="01" title="NEW SLOT" sub="新增時段" className="h-fit">
        <NewSlotForm />
      </HudPanel>
      <HudPanel
        index="02"
        title="SLOTS"
        sub="未來時段"
        bodyClassName={slots.length ? "p-0 sm:p-0" : undefined}
        footer={
          <>
            <span>OPEN {String(slots.length - booked).padStart(2, "0")}</span>
            <span className="font-mono-num">BOOKED {String(booked).padStart(2, "0")}</span>
          </>
        }
      >
        {slots.length === 0 ? (
          <HudEmpty>還沒有開放任何時段，從左邊新增。</HudEmpty>
        ) : (
          <ul className="divide-y divide-slate-200">
            {slots.map((slot) => {
              const booking = slot.bookings[0];
              return (
                <li
                  key={slot.id}
                  className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-l-4 px-4 py-2.5 text-sm ${booking ? "border-l-sky-600 bg-sky-50/50" : "border-l-transparent"}`}
                >
                  <span className="flex-1 font-mono-num font-bold">{formatRange(slot.startAt, slot.endAt)}</span>
                  {booking ? (
                    <HudTag tone="sky">已被 {booking.student.name} 預約</HudTag>
                  ) : (
                    <>
                      <HudTag tone="slate">開放中</HudTag>
                      <DeleteSlotButton slotId={slot.id} />
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </HudPanel>
    </div>
  );
}
