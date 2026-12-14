import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "../auth/auth-screen";
import { getCurrentUser } from "../auth/session";
import styles from "../login/login.module.scss";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Регистрация" };

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/rooms");

  return (
    <AuthScreen title="Регистрация в LabBook" description="Создайте аккаунт, чтобы бронировать аудитории.">
      <RegisterForm />
      <p className={styles.switchAction}><Link href="/login">Уже есть аккаунт? Войти</Link></p>
    </AuthScreen>
  );
}
