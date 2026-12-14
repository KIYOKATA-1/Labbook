import { json, Router } from "express";
import { readSessionToken, sameOrigin, sessionCookie } from "./session-http.ts";
import { sessionLifetimeSeconds, type Sessions } from "./sessions.ts";

export function createAuthRouter(sessions: Sessions) {
  const router = Router();
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.SESSION_COOKIE_SECURE === "true",
    path: "/",
  };

  router.use((_request, response, next) => {
    response.set("Cache-Control", "no-store");
    next();
  });

  router.post("/login", sameOrigin, json({ limit: "8kb" }), async (request, response) => {
    const { email, password } = request.body ?? {};
    const inputValid = typeof email === "string" && email.length <= 254 &&
      typeof password === "string" && password.length > 0 && password.length <= 1024;
    const login = inputValid ? await sessions.login(email, password, readSessionToken(request)) : null;

    if (!login) {
      response.status(401).json({ message: "Неверная почта или пароль" });
      return;
    }

    response.cookie(sessionCookie, login.token, { ...cookieOptions, maxAge: sessionLifetimeSeconds * 1000 });
    response.json(login.user);
  });

  router.get("/me", async (request, response) => {
    const user = await sessions.getUser(readSessionToken(request));
    if (!user) {
      response.sendStatus(401);
      return;
    }

    response.json(user);
  });

  router.post("/logout", sameOrigin, async (request, response) => {
    await sessions.logout(readSessionToken(request));
    response.clearCookie(sessionCookie, cookieOptions).sendStatus(204);
  });

  return router;
}
