import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./rooms/rooms.module.scss";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/rooms" className={styles.brand}>
          <span className={styles.brandIcon} aria-hidden="true"><span className={styles.monitor} /></span>
          LabBook
        </Link>
        {children}
      </div>
    </header>
  );
}
