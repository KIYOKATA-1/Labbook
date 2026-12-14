import shared from "../rooms/rooms.module.scss";
import styles from "./bookings.module.scss";
import { BookingsHeading } from "./heading";

export default function BookingsLoading() {
  return (
    <main className={shared.main}>
      <BookingsHeading />
      <div className={styles.columns} role="status" aria-label="Загружаем бронирования">
        {["Будущие брони", "История"].map((title) => (
          <section className={shared.panel} key={title}>
            <h2>{title}</h2>
            <div className={shared.loading} aria-hidden="true"><span /><span /></div>
          </section>
        ))}
      </div>
    </main>
  );
}
