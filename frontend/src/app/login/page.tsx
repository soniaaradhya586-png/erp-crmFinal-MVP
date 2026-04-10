import { redirect } from "next/navigation";

import { LoginScreen } from "@/components/login-screen";
import { getAdminAuthConfig } from "@/lib/auth-config";
import { getSession } from "@/lib/session";

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession();
  if (session) {
    redirect("/setup" as never);
  }

  const params = (await searchParams) ?? {};
  const errorKey = params.error ?? (getAdminAuthConfig() ? undefined : "auth_not_configured");

  return <LoginScreen errorKey={errorKey} />;
}
