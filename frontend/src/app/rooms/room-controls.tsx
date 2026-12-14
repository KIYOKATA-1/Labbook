"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import styles from "./rooms.module.scss";

export function RoomFilter({ buildings, building, roomId, date }: {
  buildings: string[]; building: string; roomId?: string; date: string;
}) {
  const router = useRouter();

  return (
    <select className={styles.filter} aria-label="Фильтр по корпусу" value={building}
      onChange={(event) => {
        const params = new URLSearchParams({ date });
        if (roomId) params.set("room", roomId);
        if (event.target.value) params.set("building", event.target.value);
        router.push(`/rooms?${params}`, { scroll: false });
      }}>
      <option value="">Все корпуса</option>
      {buildings.map((item) => <option value={item} key={item}>Корпус {item}</option>)}
    </select>
  );
}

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
