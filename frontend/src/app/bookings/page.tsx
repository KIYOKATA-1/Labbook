import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetryButton } from "../rooms/room-controls";
import shared from "../rooms/rooms.module.scss";
import { BookingPanels } from "./booking-panels";
import { getBookings } from "./get-bookings";
import { BookingsHeading } from "./heading";

export const metadata: Metadata = { title: "Мои бронирования" };

export default async function BookingsPage() {
  const bookings = await getBookings();
  if (bookings === "unauthorized") redirect("/login");

  return (
    <main className={shared.main}>
      <BookingsHeading />
      {bookings === "error" ? (
        <div className={shared.loadError}>
          <strong role="alert">Не удалось загрузить бронирования</strong>
          <p>Проверьте подключение и повторите попытку.</p>
          <RetryButton />
        </div>
      ) : <BookingPanels {...bookings} />}
    </main>
  );
}
