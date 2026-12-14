import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../auth/session";
import shared from "../rooms/rooms.module.scss";
import { SiteHeader } from "../site-header";
import { LoginForm } from "./login-form";
import styles from "./login.module.scss";

export const metadata: Metadata = { title: "Вход" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/rooms");

  return (
    <div className={styles.page}>
      <SiteHeader><span className={styles.service}>Университетский сервис</span></SiteHeader>
      <main className={styles.main}>
        <div className={styles.intro}>
          <p className={styles.tag}>Учебные пространства</p>
          <h1>
            <span className={styles.desktopTitle}>Место для<br /> вашей работы.</span>
            <span className={styles.mobileTitle}>Аудитории университета</span>
          </h1>
          <p className={shared.muted}>Выберите компьютерную аудиторию и забронируйте время для работы.</p>
          <div className={styles.preview}>
            <div><strong>А-204 / Расписание</strong><span>24 места</span></div>
            <ul>
              {["09:00", "10:00", "11:00", "12:00", "13:00"].map((time) => <li key={time}>{time}</li>)}
            </ul>
          </div>
        </div>
        <section className={`${shared.panel} ${styles.card}`} aria-labelledby="login-title">
          <p className={shared.eyebrow}>Личный кабинет</p>
          <h2 id="login-title">Вход в LabBook</h2>
          <p className={shared.muted}>Используйте университетскую почту.</p>
          <LoginForm />
          <p className={styles.accessNote}>Доступ для студентов и сотрудников</p>
        </section>
      </main>
      <footer className={styles.footer}>LabBook / Университетские аудитории</footer>
    </div>
  );
}
