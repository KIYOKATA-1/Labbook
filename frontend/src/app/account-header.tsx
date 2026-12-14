import Link from "next/link";
import { getCurrentUser } from "./auth/session";
import { LogoutForm } from "./auth/logout-form";
import { SiteHeader } from "./site-header";
import styles from "./rooms/rooms.module.scss";

export async function AccountHeader({ current }: { current: "rooms" | "bookings" | "admin" }) {
  const user = await getCurrentUser();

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
        {user ? <><span>{user.name}</span><LogoutForm /></> : <Link href="/login" className={styles.navLink}>Войти</Link>}
      </div>
    </SiteHeader>
  );
}
