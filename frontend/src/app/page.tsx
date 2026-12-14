import { redirect } from "next/navigation";
import { getCurrentUser } from "./auth/session";

export default async function Home() {
  redirect(await getCurrentUser() ? "/rooms" : "/login");
}
