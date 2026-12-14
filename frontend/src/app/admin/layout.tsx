import type { ReactNode } from "react";
import { AccountHeader } from "../account-header";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <><AccountHeader current="admin" />{children}</>;
}
