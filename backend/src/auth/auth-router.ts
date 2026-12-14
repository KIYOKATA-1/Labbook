import { json, Router } from "express";
import { normalizeRegistrationEmail } from "./registration-input.ts";
import { isValidPassword } from "./password.ts";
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
  const issuedCookieOptions = { ...cookieOptions, maxAge: sessionLifetimeSeconds * 1000 };

  router.use((_request, response, next) => {
    response.set("Cache-Control", "no-store");
    next();
  });

  router.post("/login", sameOrigin, json({ limit: "8kb" }), async (request, response) => {
    const { email, password } = request.body ?? {};
    const inputValid = typeof email === "string" && email.length <= 254 && isValidPassword(password);
    const login = inputValid ? await sessions.login(email, password, readSessionToken(request)) : null;

    if (!login) {
      response.status(401).json({ message: "Неверная почта или пароль" });
      return;
    }

    response.cookie(sessionCookie, login.token, issuedCookieOptions);
    response.json(login.user);
  });

  router.post("/register", sameOrigin, json({ limit: "16kb" }), async (request, response) => {
    const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
    const email = normalizeRegistrationEmail(request.body?.email);
    const password: unknown = request.body?.password;
    const confirmation: unknown = request.body?.passwordConfirmation;

    if (!name || name.length > 100 || /\p{Cc}/u.test(name)) {
      response.status(400).json({ message: "Укажите имя длиной до 100 символов" });
      return;
    }
    if (!email) {
      response.status(400).json({ message: "Укажите корректный email" });
      return;
    }
    if (!isValidPassword(password)) {
      response.status(400).json({ message: "Укажите пароль длиной от 1 до 1024 символов" });
      return;
    }

    if (password !== confirmation) {
      response.status(400).json({ message: "Пароли не совпадают" });
      return;
    }

    const registration = await sessions.register(name, email, password, readSessionToken(request));
    if (registration.status === "conflict") {
      response.status(409).json({ message: "Аккаунт с таким email уже существует" });
      return;
    }

    response.cookie(sessionCookie, registration.token, issuedCookieOptions);
    response.status(201).json(registration.user);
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
