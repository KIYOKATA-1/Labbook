import styles from "../rooms/rooms.module.scss";

export function BookingsHeading() {
  return (
    <div className={styles.heading}>
      <p className={styles.eyebrow}>Личный кабинет</p>
      <h1>Мои бронирования</h1>
      <p className={styles.muted}>Проверяйте предстоящие занятия и историю посещений.</p>
    </div>
  );
}
