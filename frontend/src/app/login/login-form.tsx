"use client";

import { useActionState, useState } from "react";
import { login } from "../auth/actions";
import shared from "../rooms/rooms.module.scss";
import styles from "./login.module.scss";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [message, action, pending] = useActionState(login, "");

  return (
    <form action={action} className={styles.form}>
      <label>
        Почта
        <input type="email" name="email" autoComplete="username" required maxLength={254}
          placeholder="anna@univer.ru" value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Пароль
        <input type="password" name="password" autoComplete="current-password" required maxLength={1024}
          aria-invalid={message === "Неверная почта или пароль"} aria-describedby={message ? "login-error" : undefined} />
      </label>
      {message && <p id="login-error" role="alert" className={styles.error}>{message}</p>}
      <button type="submit" className={shared.primary} disabled={pending}>{pending ? "Входим…" : "Войти"}</button>
    </form>
  );
}
