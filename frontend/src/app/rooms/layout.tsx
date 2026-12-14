import Link from "next/link";
import type { ReactNode } from "react";
import { getCurrentUser } from "../auth/session";
import { LogoutForm } from "../auth/logout-form";
import { SiteHeader } from "../site-header";
import styles from "./rooms.module.scss";

export default async function RoomsLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  return (
    <>
      <SiteHeader>
        <nav aria-label="Основная навигация">
          <Link href="/rooms" className={styles.navLink} aria-current="page">Аудитории</Link>
        </nav>
        <div className={styles.account}>
          {user ? <><span>{user.name}</span><LogoutForm /></> : <Link href="/login" className={styles.navLink}>Войти</Link>}
        </div>
      </SiteHeader>
      {children}
    </>
  );
}
