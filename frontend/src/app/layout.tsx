import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getInitialSession } from "./auth/session";
import { SessionProvider } from "./auth/use-session";
import "./globals.scss";

export const metadata: Metadata = {
  title: { default: "LabBook", template: "%s · LabBook" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getInitialSession();
  // Cookie mutations re-render the layout and replace stale client session state.
  const sessionKey = JSON.stringify(session);

  return (
    <html lang="ru">
      <body><SessionProvider initial={session} key={sessionKey}>{children}</SessionProvider></body>
    </html>
  );
}
