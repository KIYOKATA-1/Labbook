"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { campusBookingDate, campusDate, campusInterval } from "../rooms/campus-time";
import shared from "../rooms/rooms.module.scss";
import { cancelBooking, type CancelFeedback } from "./cancel-booking";
import type { MyBooking } from "./get-bookings";
import styles from "./bookings.module.scss";

const statusLabels = {
  active: "Моя бронь",
  in_progress: "Идёт сейчас",
  completed: "Завершено",
  cancelled: "Отменено",
};

const plural = new Intl.PluralRules("ru");

function activeCount(count: number) {
  const form = plural.select(count);
  return `${count} ${form === "one" ? "активная бронь" : form === "few" ? "активные брони" : "активных броней"}`;
}

function formatBookingTime(booking: MyBooking, long = false) {
  const date = campusDate(campusBookingDate(booking.startsAt), long ? { dateStyle: "long" } : { day: "numeric", month: "long" });
  return `${date} · ${campusInterval(booking.startsAt, booking.endsAt)}`;
}

function BookingCard({ booking, onCancel }: { booking: MyBooking; onCancel: (booking: MyBooking) => void }) {
  return (
    <li className={styles.card} data-status={booking.status}>
      <div className={styles.cardHeader}>
        <span className={shared.roomIcon} aria-hidden="true"><span className={shared.monitor} /></span>
        <div className={styles.roomName}>
          <strong>Аудитория {booking.roomNumber}</strong>
          <span>{booking.subjectName}</span>
        </div>
        <span className={`${shared.badge} ${styles.status}`} data-status={booking.status === "active" ? "mine" : booking.status}>
          {statusLabels[booking.status]}
        </span>
      </div>
      <p className={styles.date}><span className={styles.calendar} aria-hidden="true" />{formatBookingTime(booking)}</p>
      {booking.status === "active" && (
        <button className={`${shared.secondary} ${styles.danger}`} type="button" onClick={() => onCancel(booking)}>Отменить бронь</button>
      )}
    </li>
  );
}

export function BookingPanels({ upcoming, history, inProgress }: {
  upcoming: MyBooking[];
  history: MyBooking[];
  inProgress: MyBooking[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<MyBooking | null>(null);
  const [feedback, setFeedback] = useState<(CancelFeedback & { booking?: MyBooking }) | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(booking: MyBooking) {
    setFeedback(null);
    setSelected(booking);
    dialog.current?.showModal();
  }

  function confirm() {
    if (!selected || pending) return;
    const booking = selected;

    startTransition(async () => {
      let result: CancelFeedback;
      try {
        result = await cancelBooking(booking.id);
      } catch {
        result = { success: false, message: "Не удалось отменить бронь. Повторите попытку." };
      }
      setFeedback({ ...result, booking });
      dialog.current?.close();
    });
  }

  return (
    <>
      {feedback && (
        <div className={`${shared.feedback} ${styles.feedback}`} data-success={feedback.success}
          role={feedback.success ? "status" : "alert"}>
          <strong>{feedback.message}</strong>
          {feedback.success && feedback.booking && (
            <span>{feedback.booking.roomNumber} · {formatBookingTime(feedback.booking)}</span>
          )}
        </div>
      )}

      <div className={styles.columns}>
        <section className={shared.panel} aria-labelledby="upcoming">
          <h2 id="upcoming">Будущие брони</h2>
          <p className={shared.muted}>{activeCount(upcoming.length)}</p>
          {upcoming.length ? (
            <ul className={styles.list}>
              {upcoming.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={choose} />)}
            </ul>
          ) : (
            <div className={styles.empty}>
              <strong>Будущих броней пока нет</strong>
              <p className={shared.muted}>Выберите аудиторию и забронируйте время.</p>
              <Link href="/rooms" className={`${shared.primary} ${styles.roomsLink}`}>К аудиториям</Link>
            </div>
          )}
          {inProgress.length > 0 && (
            <>
              <h3 className={styles.now}>Сейчас</h3>
              <ul className={styles.list}>
                {inProgress.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={choose} />)}
              </ul>
            </>
          )}
        </section>
        <section className={shared.panel} aria-labelledby="history">
          <h2 id="history">История</h2>
          <p className={shared.muted}>Завершённые и отменённые брони</p>
          {history.length ? (
            <ul className={styles.list}>
              {history.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={choose} />)}
            </ul>
          ) : <p className={`${shared.muted} ${styles.empty}`}>История бронирований пока пуста</p>}
        </section>
      </div>

      <dialog ref={dialog} className={shared.dialog} aria-labelledby="cancel-title"
        onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <p className={shared.eyebrow}>Отмена брони</p>
        <h2 id="cancel-title">Отменить бронь?</h2>
        <p className={shared.muted}>После отмены слот станет доступен другим пользователям.</p>
        {selected && (
          <div className={shared.summary}>
            <strong>Аудитория {selected.roomNumber}</strong>
            <span>{formatBookingTime(selected, true)}</span>
            <span>{selected.subjectName}</span>
          </div>
        )}
        <div className={shared.dialogActions}>
          <button type="button" className={shared.secondary} disabled={pending} onClick={() => dialog.current?.close()}>Оставить бронь</button>
          <button type="button" className={`${shared.secondary} ${styles.danger}`} disabled={pending} onClick={confirm}>
            {pending ? "Отменяем…" : "Отменить бронь"}
          </button>
        </div>
      </dialog>
    </>
  );
}
