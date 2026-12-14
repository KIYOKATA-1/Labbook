"use client";

import { useActionState } from "react";
import { logout } from "./actions";
import styles from "../rooms/rooms.module.scss";

export function LogoutForm() {
  const [error, action, pending] = useActionState(logout, "");
  return (
    <form action={action}>
      <button type="submit" className={styles.secondary} disabled={pending}>Выйти</button>
      {error && <p role="alert" className={styles.logoutError}>{error}</p>}
    </form>
  );
}
