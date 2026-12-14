import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../auth/session";
import { campusBookingDate, campusDate, campusInterval, campusToday } from "../rooms/campus-time";
import { RetryButton } from "../rooms/room-controls";
import shared from "../rooms/rooms.module.scss";
import { getAdminList } from "./admin-data";
import { AdminDialog } from "./admin-dialog";
import styles from "./admin.module.scss";

export const metadata: Metadata = { title: "Кабинет администратора" };

const tabs = { rooms: "Аудитории", slots: "Слоты", bookings: "Бронирования" };
const plural = new Intl.PluralRules("ru");
const statusLabels = {
  available: "Свободно", occupied: "Занято", past: "Прошло",
  active: "Подтверждена", in_progress: "Идёт сейчас", completed: "Завершено", cancelled: "Отменена",
};

function LoadError() {
  return (
    <div className={shared.loadError}>
      <strong role="alert">Не удалось загрузить данные</strong>
      <p>Проверьте подключение и повторите попытку.</p>
      <RetryButton />
    </div>
  );
}

function places(capacity: number) {
  const form = plural.select(capacity);
  return `${capacity} ${form === "one" ? "место" : form === "few" ? "места" : "мест"}`;
}

function DatedListControl({ tab, date }: { tab: "slots" | "bookings"; date: string }) {
  return (
    <Form action="/admin" className={shared.dateForm} scroll={false} key={date}>
      <input type="hidden" name="tab" value={tab} />
      <input type="date" name="date" defaultValue={date} required aria-label="Дата списка" />
      <button type="submit" className={shared.secondary}>Показать</button>
    </Form>
  );
}

async function RoomsPanel({ date }: { date: string }) {
  const rooms = await getAdminList("rooms");
  return (
    <section className={shared.panel} aria-labelledby="admin-list-title">
      <div className={styles.panelHeader}>
        <div>
          <h2 id="admin-list-title">Аудитории</h2>
          {rooms && <p className={shared.muted}>Всего в кампусе: {rooms.length}</p>}
        </div>
        <AdminDialog kind="rooms" date={date} />
      </div>
      {rooms === null ? <LoadError /> : rooms.length === 0 ? <p className={shared.muted}>Аудиторий пока нет</p> : (
        <>
          <div className={styles.columnLabels} aria-hidden="true"><span>Номер</span><span>Корпус</span><span>Вместимость</span></div>
          <ul className={styles.rows}>
            {rooms.map((room) => (
              <li key={room.id} className={`${styles.row} ${styles.roomRow}`}>
                <strong><span className={styles.rowIcon} aria-hidden="true"><span className={shared.monitor} /></span>{room.number}</strong>
                <span>Корпус {room.building}</span>
                <span>{places(room.capacity)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

async function DatedPanel({ tab, date }: { tab: "slots" | "bookings"; date: string }) {
  const [rows, rooms] = await Promise.all([
    tab === "slots" ? getAdminList("slots", date) : getAdminList("bookings", date),
    tab === "slots" ? getAdminList("rooms") : null,
  ]);

  return (
    <section className={shared.panel} aria-labelledby="admin-list-title">
      <div className={styles.panelHeader}>
        <div>
          <h2 id="admin-list-title">{tab === "slots" ? "Слоты расписания" : "Все бронирования"}</h2>
          <p className={shared.muted}>{campusDate(date, { dateStyle: "long" })} · Время кампуса</p>
        </div>
        <div className={styles.controls}>
          <DatedListControl tab={tab} date={date} />
          {tab === "slots" && <AdminDialog kind="slots" rooms={rooms ?? []} date={date} />}
        </div>
      </div>
      {rows === null || (tab === "slots" && rooms === null) ? <LoadError /> : rows.length === 0 ? (
        <p className={shared.muted}>{tab === "slots" ? "На эту дату нет слотов" : "На эту дату нет бронирований"}</p>
      ) : (
        <ul className={styles.rows}>
          {rows.map((row) => (
            <li key={row.id} className={styles.row}>
              <div className={styles.identity}>
                <strong>{row.roomNumber} · Корпус {row.building}</strong>
                {"userName" in row && <span>{row.userName ?? "Без владельца"}</span>}
              </div>
              <span>{campusDate(campusBookingDate(row.startsAt), { day: "numeric", month: "long" })} · {campusInterval(row.startsAt, row.endsAt)}</span>
              <span data-status={row.status === "active" ? "mine" : row.status} className={`${shared.badge} ${styles.status}`}>{statusLabels[row.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; date?: string }> }) {
  const [user, query] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/rooms");

  const tab = query.tab === "slots" || query.tab === "bookings" ? query.tab : "rooms";
  const candidate = typeof query.date === "string" ? query.date : "";
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(candidate) && candidate.length === 10 && !candidate.startsWith("0000") &&
    Number.isFinite(Date.parse(candidate)) && new Date(candidate).toISOString().slice(0, 10) === candidate;
  const date = validDate ? candidate : campusToday();

  return (
    <main className={shared.main}>
      <div className={shared.heading}>
        <p className={shared.eyebrow}>Управление кампусом</p>
        <h1>Кабинет администратора</h1>
        <p className={shared.muted}>Управляйте аудиториями, расписанием и бронированиями.</p>
      </div>
      <nav className={styles.tabs} aria-label="Разделы кабинета">
        {Object.entries(tabs).map(([key, label]) => (
          <Link key={key} href={`/admin?${new URLSearchParams({ tab: key, date })}`}
            aria-current={tab === key ? "page" : undefined} scroll={false}>{label}</Link>
        ))}
      </nav>
      {tab === "rooms" ? <RoomsPanel date={date} /> : <DatedPanel tab={tab} date={date} />}
    </main>
  );
}
