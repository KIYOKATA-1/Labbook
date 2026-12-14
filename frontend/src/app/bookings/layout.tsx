import type { ReactNode } from "react";
import { AccountHeader } from "../account-header";

export default function BookingsLayout({ children }: { children: ReactNode }) {
  return <><AccountHeader current="bookings" />{children}</>;
}
