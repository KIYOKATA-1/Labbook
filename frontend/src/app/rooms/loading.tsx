import { RoomsHeading, ScheduleLoading } from "./rooms-screen";
import styles from "./rooms.module.scss";

export default function Loading() {
  return (
    <main className={styles.main}>
      <RoomsHeading />
      <div className={styles.workspace}>
        <aside className={styles.panel}><h2>Компьютерные классы</h2><p className={styles.muted}>Загружаем аудитории…</p></aside>
        <section className={styles.panel}><h2>Расписание</h2><ScheduleLoading /></section>
      </div>
    </main>
  );
}
