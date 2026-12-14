"use client";

import { useRef, useState, useTransition } from "react";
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

const statusLabels = { available: "Свободно", occupied: "Занято", past: "Прошло" };

export function SlotList({ room, date, rows }: {
  room: { id: string; number: string; building: string };
  date: string;
  rows: ScheduleRow[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<ScheduleRow | null>(null);
  const [feedback, setFeedback] = useState<BookingFeedback | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(row: ScheduleRow) {
    setFeedback(null);
    setSelected(row);
    dialog.current?.showModal();
  }

  function confirm() {
    if (pending || !selected?.slotId) return;

    const slotId = selected.slotId;
    startTransition(async () => {
      let result: BookingFeedback;
      try {
        result = await bookSlot(room.id, slotId);
      } catch {
        result = { status: "error", message: "Не удалось подтвердить бронь. Повторите попытку." };
      }
      setFeedback(result);
      dialog.current?.close();
    });
  }

  return (
    <>
      {feedback && (
        <p role={feedback.status === "success" ? "status" : "alert"} className={styles.feedback}
          data-success={feedback.status === "success"}>
          {feedback.message}
        </p>
      )}
      <div className={styles.legend} aria-label="Статусы слотов">
        <span className={styles.badge} data-status="available">Свободно</span>
        <span className={styles.badge} data-status="occupied">Занято</span>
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
                <button type="button" className={styles.primary} onClick={() => choose(row)}>Выбрать слот</button>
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
            <strong>Аудитория {room.number} · Корпус {room.building}</strong>
            <span>{campusDate(date, { dateStyle: "long" })} · {campusInterval(selected.startsAt, selected.endsAt)}</span>
          </div>
        )}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.secondary} disabled={pending} onClick={() => dialog.current?.close()}>Назад</button>
          <button type="button" className={styles.primary} disabled={pending} onClick={confirm}>
            {pending ? "Подтверждаем…" : "Подтвердить бронь"}
          </button>
        </div>
      </dialog>
    </>
  );
}
