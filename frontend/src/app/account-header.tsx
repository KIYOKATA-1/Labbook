"use client";

import Link from "next/link";
import { useSession } from "./auth/use-session";
import { LogoutForm } from "./auth/logout-form";
import { SiteHeader } from "./site-header";
import styles from "./rooms/rooms.module.scss";

export function AccountHeader({ current }: { current: "rooms" | "bookings" | "admin" }) {
  const { user, status, refreshSession } = useSession();

  return (
    <SiteHeader>
      <nav className={styles.accountNav} aria-label="Основная навигация">
        <Link href="/rooms" className={styles.navLink} aria-current={current === "rooms" ? "page" : undefined}>Аудитории</Link>
        {user && (
          <Link href="/bookings" className={styles.navLink} aria-current={current === "bookings" ? "page" : undefined}>Мои брони</Link>
        )}
        {user?.role === "admin" && (
          <Link href="/admin" className={styles.navLink} aria-current={current === "admin" ? "page" : undefined}>Администратор</Link>
        )}
      </nav>
      <div className={styles.account}>
        {status === "authenticated" && <><span>{user.name}</span><LogoutForm /></>}
        {status === "unauthenticated" && <Link href="/login" className={styles.navLink}>Войти</Link>}
        {status === "loading" && <span role="status">Проверяем сессию…</span>}
        {status === "error" && (
          <>
            <span role="alert">Не удалось загрузить сессию</span>
            <button className={styles.secondary} type="button" onClick={() => void refreshSession()}>
              Повторить
            </button>
          </>
        )}
      </div>
    </SiteHeader>
  );
}
