import type { Request, RequestHandler } from "express";
import type { Sessions, User } from "./sessions.ts";

export const sessionCookie = "labbook_session";

export function readSessionToken(request: Request) {
  return request.get("cookie")?.match(/(?:^|;\s*)labbook_session=([\w-]{43})(?=;|$)/)?.[1];
}

export const sameOrigin: RequestHandler = (request, response, next) => {
  const origin = request.get("origin");
  if (origin && origin !== `${request.protocol}://${request.get("host")}`) {
    response.sendStatus(403);
    return;
  }

  next();
};

export function requireSession(sessions: Sessions, role?: User["role"]): RequestHandler {
  return async (request, response, next) => {
    const user = await sessions.getUser(readSessionToken(request));
    if (!user) {
      response.status(401).json({ message: "Требуется вход" });
      return;
    }

    if (role && user.role !== role) {
      response.status(403).json({ message: "Доступ запрещён" });
      return;
    }

    response.locals.userId = user.id;
    next();
  };
}
