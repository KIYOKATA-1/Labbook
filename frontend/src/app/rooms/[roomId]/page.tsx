import type { Metadata } from "next";
import { RoomsScreen, type RoomQuery } from "../rooms-screen";

export const metadata: Metadata = { title: "Расписание аудитории" };

export default async function SchedulePage({ params, searchParams }: {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<RoomQuery>;
}) {
  const [{ roomId }, query] = await Promise.all([params, searchParams]);
  return <RoomsScreen query={{ ...query, room: roomId }} />;
}
