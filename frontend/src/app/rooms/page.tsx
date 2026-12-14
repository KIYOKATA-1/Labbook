import type { Metadata } from "next";
import { getRooms } from "./get-rooms";
import styles from "./rooms.module.scss";

export const metadata: Metadata = { title: "Аудитории" };
export const dynamic = "force-dynamic";

const capacityPlural = new Intl.PluralRules("ru");

function formatCapacity(capacity: number) {
  const plural = capacityPlural.select(capacity);
  if (plural === "one") return `${capacity} место`;
  if (plural === "few") return `${capacity} места`;
  return `${capacity} мест`;
}

export default async function RoomsPage() {
  const rooms = await getRooms();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>Lab<span>Book</span></span>
      </header>
      <main className={styles.panel} aria-labelledby="rooms-title">
        <h1 id="rooms-title">Аудитории</h1>
        {rooms === null ? (
          <p className={styles.message} role="alert">Не удалось загрузить аудитории</p>
        ) : rooms.length === 0 ? (
          <p className={styles.message}>Аудиторий пока нет</p>
        ) : (
          <ul className={styles.grid}>
            {rooms.map((room) => (
              <li key={room.id} className={styles.card}>
                <span className={styles.monitor} aria-hidden="true" />
                <h2>{room.number}</h2>
                <dl className={styles.details}>
                  <div><dt>Корпус</dt><dd>{room.building}</dd></div>
                  <div><dt>Вместимость</dt><dd>{formatCapacity(room.capacity)}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
