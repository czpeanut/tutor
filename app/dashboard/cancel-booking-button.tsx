"use client";

import { useTransition } from "react";
import { cancelBooking } from "@/app/actions/bookings";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="btn-danger"
      disabled={pending}
      onClick={() => {
        if (confirm("確定要取消這堂課嗎？")) startTransition(() => cancelBooking(bookingId));
      }}
    >
      {pending ? "取消中…" : "取消預約"}
    </button>
  );
}
