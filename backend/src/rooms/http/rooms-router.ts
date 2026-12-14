import { Router } from "express";
import type { ListRooms } from "../application/list-rooms.ts";

export function createRoomsRouter(listRooms: ListRooms) {
  const router = Router();

  router.get("/", async (_request, response) => {
    response.json(await listRooms.execute());
  });

  return router;
}
