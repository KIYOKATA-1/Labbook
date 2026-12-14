import type { ReactNode } from "react";
import { AccountHeader } from "../account-header";

export default function RoomsLayout({ children }: { children: ReactNode }) {
  return <><AccountHeader current="rooms" />{children}</>;
}
