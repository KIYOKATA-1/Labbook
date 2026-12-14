"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { isSessionUser, type SessionState } from "./session-state";

type SessionContextValue = SessionState & { refreshSession: () => Promise<void> };

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ initial, children }: { initial: SessionState; children: ReactNode }) {
  const [session, setSession] = useState(initial);
  const currentRequest = useRef<AbortController | null>(null);

  useEffect(() => () => currentRequest.current?.abort(), []);

  const refreshSession = useCallback(async () => {
    currentRequest.current?.abort();
    const controller = new AbortController();
    currentRequest.current = controller;
    setSession({ status: "loading", user: null });

    let next: SessionState = { status: "error", user: null };
    try {
      const response = await fetch("/api/session", { cache: "no-store", signal: controller.signal });
      if (response.status === 401) {
        next = { status: "unauthenticated", user: null };
      } else if (response.ok) {
        const user: unknown = await response.json();
        if (isSessionUser(user)) next = { status: "authenticated", user };
      }
    } catch {
      // An aborted request must not replace the state of a newer refresh.
    }

    if (!controller.signal.aborted) setSession(next);
  }, []);

  return (
    <SessionContext.Provider value={{ ...session, refreshSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession requires a SessionProvider");
  return value;
}
