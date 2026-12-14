"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type SubmitEvent } from "react";
import { bookSlot, type BookingFeedback } from "./book-slot";
import { campusDate, campusInterval } from "./campus-time";
import type { RoomSlot } from "./get-slots";
import styles from "./rooms.module.scss";

export interface ScheduleRow {
  startsAt: string;
  endsAt: string;
  status: RoomSlot["status"];
  slotId?: string;
  title?: string;
}

const statusLabels = { available: "Свободно", occupied: "Занято", past: "Прошло", mine: "Моя бронь" };

export function SlotList({ room, date, rows, signedIn }: {
  room: { id: string; number: string };
  date: string;
  rows: ScheduleRow[];
  signedIn: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<ScheduleRow | null>(null);
  const [subjectName, setSubjectName] = useState("");
  const [feedback, setFeedback] = useState<BookingFeedback | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(row: ScheduleRow) {
    setFeedback(null);
    setSelected(row);
    setSubjectName("");
    dialog.current?.showModal();
  }

  function confirm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !selected?.slotId) return;

    const slotId = selected.slotId;
    startTransition(async () => {
      let result: BookingFeedback;
      try {
        result = await bookSlot(room.id, slotId, subjectName);
      } catch {
        result = { status: "error", message: "Не удалось подтвердить бронь. Повторите попытку." };
      }
      setFeedback(result);
      if (result.status === "success") dialog.current?.close();
    });
  }

  return (
    <>
      {feedback?.status === "success" && (
        <p role="status" className={styles.feedback} data-success="true">
          {feedback.message}
        </p>
      )}
      <div className={styles.legend} aria-label="Статусы слотов">
        <span className={styles.badge} data-status="available">Свободно</span>
        <span className={styles.badge} data-status="occupied">Занято</span>
        {rows.some((row) => row.status === "mine") && <span className={styles.badge} data-status="mine">Моя бронь</span>}
      </div>
      <ul className={styles.slotList}>
        {rows.map((row, index) => (
          <li className={styles.slot} data-status={row.status} key={row.slotId ?? index}>
            <div className={styles.slotTime}>
              <span className={styles.clockIcon} aria-hidden="true" />
              <div>
                <strong>{campusInterval(row.startsAt, row.endsAt)}</strong>
                {row.title && <span className={styles.lessonTitle}>{row.title}</span>}
              </div>
            </div>
            <div className={styles.slotActions}>
              <span className={styles.badge} data-status={row.status}>{statusLabels[row.status]}</span>
              {row.slotId && row.status === "available" && (
                signedIn
                  ? <button type="button" className={styles.primary} onClick={() => choose(row)}>Выбрать слот</button>
                  : <Link className={styles.secondary} href="/login">Войти для брони</Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className={styles.timeNote}>Время кампуса</p>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="confirm-title"
        onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <p className={styles.eyebrow}>Подтверждение</p>
        <h2 id="confirm-title">Подтвердить бронь?</h2>
        <p className={styles.muted}>Проверьте аудиторию и время перед бронированием.</p>
        {selected && (
          <div className={styles.summary}>
            <strong>Аудитория {room.number}</strong>
            <span>{campusDate(date, { dateStyle: "long" })} · {campusInterval(selected.startsAt, selected.endsAt)}</span>
          </div>
        )}
        <form className={styles.subjectForm} onSubmit={confirm}>
          <label>
            Название предмета
            <input value={subjectName} onChange={(event) => setSubjectName(event.target.value)}
              name="subjectName" placeholder="Например, Базы данных" required maxLength={120}
              aria-describedby={feedback && feedback.status !== "success" ? "booking-error" : undefined} />
          </label>
          {feedback && feedback.status !== "success" && (
            <p id="booking-error" role="alert" className={styles.feedback}>{feedback.message}</p>
          )}
          <div className={styles.dialogActions}>
            <button type="button" className={styles.secondary} disabled={pending} onClick={() => dialog.current?.close()}>Назад</button>
            <button type="submit" className={styles.primary} disabled={pending}>
              {pending ? "Подтверждаем…" : "Подтвердить бронь"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
