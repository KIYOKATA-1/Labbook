import { Router } from "express";
import { requireSession, sameOrigin } from "../../auth/session-http.ts";
import type { Sessions } from "../../auth/sessions.ts";
import type { ListMyBookings } from "../application/list-my-bookings.ts";
import type { MyBookingsRepository } from "../application/my-bookings-repository.ts";

export function createBookingsRouter(list: ListMyBookings, repository: MyBookingsRepository, sessions: Sessions) {
  const router = Router();
  const authorize = requireSession(sessions);

  router.get("/me", authorize, async (_request, response) => {
    response.set("Cache-Control", "private, no-store");
    response.json(await list.execute(response.locals.userId));
  });

  router.patch("/:bookingId/cancel", sameOrigin, authorize, async (request, response) => {
    const { bookingId } = request.params;
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(bookingId)) {
      response.status(404).json({ message: "Бронь не найдена" });
      return;
    }

    const result = await repository.cancel(bookingId, response.locals.userId);
    switch (result.status) {
      case "cancelled":
        response.json(result.booking);
        break;
      case "not-found":
        response.status(404).json({ message: "Бронь не найдена" });
        break;
      case "started":
        response.status(409).json({ message: "Бронь уже началась" });
        break;
    }
  });

  return router;
}
