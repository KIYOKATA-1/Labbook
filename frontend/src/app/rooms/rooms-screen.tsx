import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { getCurrentUser } from "../auth/session";
import { getSchedule } from "./[roomId]/get-schedule";
import { campusDate, campusToday } from "./campus-time";
import { getRooms, type Room } from "./get-rooms";
import { getSlots } from "./get-slots";
import { RetryButton, RoomFilter } from "./room-controls";
import { SlotList, type ScheduleRow } from "./slot-list";
import styles from "./rooms.module.scss";

export type RoomQuery = { room?: string; building?: string; date?: string };

function roomLink(room: string, date: string, building: string) {
  const params = new URLSearchParams({ room, date });
  if (building) params.set("building", building);
  return `/rooms?${params}`;
}

const plural = new Intl.PluralRules("ru");

function roomCount(count: number) {
  const form = plural.select(count);
  return `${count} ${form === "one" ? "аудитория" : form === "few" ? "аудитории" : "аудиторий"}`;
}

function places(count: number) {
  const form = plural.select(count);
  return `${count} ${form === "one" ? "место" : form === "few" ? "места" : "мест"}`;
}

function LoadError({ title }: { title: string }) {
  return (
    <div className={styles.loadError}>
      <strong role="alert">{title}</strong>
      <p>Проверьте подключение и повторите попытку.</p>
      <RetryButton />
    </div>
  );
}

export function ScheduleLoading() {
  return (
    <div className={styles.loading} role="status">
      <strong>Загружаем расписание…</strong>
      {[0, 1, 2, 3].map((item) => <span key={item} aria-hidden="true" />)}
    </div>
  );
}

async function Schedule({ room, date }: { room: Room; date: string }) {
  const [schedule, slots, user] = await Promise.all([getSchedule(room.id, date), getSlots(room.id, date), getCurrentUser()]);
  if (schedule.status === "invalid-date") return <p role="alert">Укажите корректную дату</p>;
  if (schedule.status === "not-found") return <p role="alert">Аудитория не найдена</p>;
  if (schedule.status !== "ok" || !slots) return <LoadError title="Не удалось загрузить расписание" />;

  const rows: ScheduleRow[] = slots.map((slot) => ({ ...slot, slotId: slot.id }));
  const slotIntervals = new Set(slots.map((slot) => `${slot.startsAt}/${slot.endsAt}`));
  for (const entry of schedule.entries) {
    if (!slotIntervals.has(`${entry.startsAt}/${entry.endsAt}`)) {
      rows.push({ ...entry, status: entry.title === "Моя бронь" ? "mine" : "occupied" });
    }
  }
  rows.sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt));
  return rows.length > 0
    ? <SlotList room={room} date={date} rows={rows} signedIn={Boolean(user)} />
    : <p className={styles.muted}>На эту дату нет слотов и занятий</p>;
}

export function RoomsHeading() {
  return (
    <div className={styles.heading}>
      <p className={styles.eyebrow}>Бронирование</p>
      <h1>Аудитории</h1>
      <p className={styles.muted}>Выберите компьютерную аудиторию и время для работы.</p>
    </div>
  );
}

export async function RoomsScreen({ query }: { query: RoomQuery }) {
  const rooms = await getRooms();
  const date = typeof query.date === "string" ? query.date : campusToday();
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date && !date.startsWith("0000");
  const buildings = [...new Set(rooms?.map((room) => room.building))].sort((a, b) => a.localeCompare(b, "ru"));
  const building = buildings.find((item) => item === query.building) ?? "";
  const filtered = rooms?.filter((room) => !building || room.building === building) ?? [];
  const unknown = Boolean(query.room && rooms && !rooms.some((room) => room.id === query.room));
  const room = unknown ? undefined : filtered.find((item) => item.id === query.room) ?? filtered[0];

  return (
    <main className={styles.main}>
      <RoomsHeading />
      <div className={styles.workspace}>
        <aside className={styles.panel} aria-labelledby="catalog-title">
          <h2 id="catalog-title">Компьютерные классы</h2>
          {rooms === null ? <LoadError title="Не удалось загрузить аудитории" /> : (
            <>
              <p className={styles.muted}>{roomCount(filtered.length)}</p>
              <RoomFilter buildings={buildings} building={building} roomId={room?.id} date={date} />
              {filtered.length === 0 ? <p className={styles.muted}>Аудиторий пока нет</p> : (
                <ul className={styles.rooms}>
                  {filtered.map((item) => (
                    <li key={item.id}>
                      <Link href={roomLink(item.id, date, building)} scroll={false}
                        className={styles.room} aria-current={item.id === room?.id ? "true" : undefined}>
                        <span className={styles.roomIcon} aria-hidden="true"><span className={styles.monitor} /></span>
                        <span><strong>{item.number}</strong>
                          <small>Корпус {item.building} · {places(item.capacity)}</small>
                        </span>
                        <span className={styles.chevron} aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </aside>
        <section className={styles.panel} aria-labelledby="schedule-title">
          <div className={styles.scheduleHeader}>
            <div>
              <h2 id="schedule-title">Расписание{room && ` · ${room.number}`}</h2>
              {validDate && <p className={styles.muted}>{campusDate(date, { weekday: "long", day: "numeric", month: "long" })}</p>}
            </div>
            {room && (
              <Form action="/rooms" className={styles.dateForm} scroll={false} key={date}>
                <input type="hidden" name="room" value={room.id} />
                {building && <input type="hidden" name="building" value={building} />}
                <input type="date" name="date" aria-label="Дата расписания" defaultValue={validDate ? date : ""} required />
                <button className={styles.secondary} type="submit">Показать</button>
              </Form>
            )}
          </div>
          {unknown && <p role="alert">Аудитория не найдена</p>}
          {room && (validDate
            ? <Suspense fallback={<ScheduleLoading />} key={`${room.id}/${date}`}><Schedule room={room} date={date} /></Suspense>
            : <p role="alert">Укажите корректную дату</p>)}
        </section>
      </div>
    </main>
  );
}
