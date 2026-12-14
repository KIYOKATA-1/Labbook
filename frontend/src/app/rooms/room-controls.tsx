"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "./rooms.module.scss";

export function RetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button type="button" className={styles.secondary} disabled={pending}
      onClick={() => startTransition(() => router.refresh())}>
      {pending ? "Загружаем…" : "Повторить"}
    </button>
  );
}
