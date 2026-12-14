import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./rooms.module.scss";

export default function RoomsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/rooms" className={styles.brand}>
            <span className={styles.brandIcon} aria-hidden="true"><span className={styles.monitor} /></span>
            LabBook
          </Link>
          <nav aria-label="Основная навигация">
            <Link href="/rooms" className={styles.navLink} aria-current="page">Аудитории</Link>
          </nav>
        </div>
      </header>
      {children}
    </>
  );
}
