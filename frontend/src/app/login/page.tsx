import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "../auth/auth-screen";
import { getCurrentUser } from "../auth/session";
import { LoginForm } from "./login-form";
import styles from "./login.module.scss";

export const metadata: Metadata = { title: "Вход" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/rooms");

  return (
    <AuthScreen title="Вход в LabBook" description="Используйте университетскую почту.">
      <LoginForm />
      <p className={styles.switchAction}><Link href="/register">Зарегистрироваться</Link></p>
      <p className={styles.accessNote}>Доступ для студентов и сотрудников</p>
    </AuthScreen>
  );
}
