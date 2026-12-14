"use client";

import { useActionState, useState } from "react";
import { register } from "../auth/actions";
import styles from "../login/login.module.scss";
import shared from "../rooms/rooms.module.scss";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, action, pending] = useActionState(register, "");

  return (
    <form action={action} className={styles.form} aria-describedby={message ? "registration-error" : undefined}>
      <label>
        Имя
        <input name="name" autoComplete="name" required maxLength={100}
          value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        Email
        <input type="email" name="email" autoComplete="email" required maxLength={254}
          value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Пароль
        <input type="password" name="password" autoComplete="new-password" required maxLength={1024} />
      </label>
      <label>
        Подтверждение пароля
        <input type="password" name="passwordConfirmation" autoComplete="new-password" required maxLength={1024}
          aria-invalid={message === "Пароли не совпадают"}
          aria-describedby={message === "Пароли не совпадают" ? "registration-error" : undefined} />
      </label>
      {message && <p id="registration-error" role="alert" className={styles.error}>{message}</p>}
      <button type="submit" className={shared.primary} disabled={pending}>
        {pending ? "Регистрируем…" : "Зарегистрироваться"}
      </button>
    </form>
  );
}
