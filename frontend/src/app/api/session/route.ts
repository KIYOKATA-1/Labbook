import { loadSession } from "../../auth/session";

export async function GET() {
  const session = await loadSession();
  const status = session.status === "authenticated" ? 200 : session.status === "unauthenticated" ? 401 : 502;

  return Response.json(session.user, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
