"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type SubmitEvent } from "react";
import type { Room } from "../rooms/get-rooms";
import shared from "../rooms/rooms.module.scss";
import { createAdminRecord } from "./admin-actions";
import styles from "./admin.module.scss";

export function AdminDialog({ kind, rooms = [], date }: {
  kind: "rooms" | "slots"; rooms?: Room[]; date: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const addingRoom = kind === "rooms";
  const title = addingRoom ? "Добавить аудиторию" : "Добавить слот";

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    startTransition(async () => {
      try {
        const result = await createAdminRecord(kind, data);
        if (!result.success) {
          setError(result.message);
          return;
        }

        form.reset();
        dialog.current?.close();
        setNotice(result.message);
        const slotDate = data.get("date");
        if (!addingRoom && typeof slotDate === "string" && slotDate !== date) {
          router.replace(`/admin?${new URLSearchParams({ tab: "slots", date: slotDate })}`, { scroll: false });
        }
      } catch {
        setError("Не удалось сохранить. Повторите попытку.");
      }
    });
  }

  return (
    <div className={styles.addAction}>
      <button type="button" className={shared.primary} disabled={!addingRoom && !rooms.length}
        onClick={() => { setError(""); setNotice(""); dialog.current?.showModal(); }}>
        + {title}
      </button>
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      <dialog ref={dialog} className={shared.dialog} aria-labelledby="admin-dialog-title"
        onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <p className={shared.eyebrow}>{addingRoom ? "Управление кампусом" : "Расписание"}</p>
        <h2 id="admin-dialog-title">{title}</h2>
        <p className={shared.muted}>
          {addingRoom ? "Укажите номер, корпус и количество рабочих мест." : "Укажите аудиторию и интервал по времени кампуса."}
        </p>
        <form className={styles.fields} onSubmit={submit}>
          {addingRoom ? (
            <>
              <label>Номер аудитории<input name="number" placeholder="Б-215" required maxLength={50} /></label>
              <label>Корпус<input name="building" placeholder="Б" required maxLength={50} /></label>
              <label>Вместимость<input type="number" name="capacity" min={1} max={2147483647} step={1} placeholder="20" required /></label>
            </>
          ) : (
            <>
              <label>Аудитория
                <select name="roomId" required>
                  {rooms.map((room) => <option key={room.id} value={room.id}>{room.number} · Корпус {room.building}</option>)}
                </select>
              </label>
              <label>Дата<input type="date" name="date" defaultValue={date} key={date} required /></label>
              <label>Время начала<input type="time" name="start" required /></label>
              <label>Время окончания<input type="time" name="end" required /></label>
            </>
          )}
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <div className={shared.dialogActions}>
            <button type="button" className={shared.secondary} disabled={pending} onClick={() => dialog.current?.close()}>Отмена</button>
            <button type="submit" className={shared.primary} disabled={pending}>{pending ? "Сохраняем…" : title}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
