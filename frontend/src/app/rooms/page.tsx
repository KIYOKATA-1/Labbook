import type { Metadata } from "next";
import { RoomsScreen, type RoomQuery } from "./rooms-screen";

export const metadata: Metadata = { title: "Аудитории" };

export default async function RoomsPage({ searchParams }: { searchParams: Promise<RoomQuery> }) {
  return <RoomsScreen query={await searchParams} />;
}
