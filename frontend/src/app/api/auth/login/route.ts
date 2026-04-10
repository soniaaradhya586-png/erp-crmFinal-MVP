import { NextResponse } from "next/server";

import { ADMIN_ROLE, SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import { getAdminAuthConfig, normalizeDisplayName, safeCompare } from "@/lib/auth-config";
import { encodeSession } from "@/lib/session";

function redirectToLogin(errorKey: string) {
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: `/login?error=${errorKey}`
    }
  });
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = String(formData.get("password") ?? "");
  const displayName = normalizeDisplayName(String(formData.get("displayName") ?? ""));
  const authConfig = getAdminAuthConfig();

  if (!authConfig) {
    return redirectToLogin("auth_not_configured");
  }

  if (!safeCompare(password, authConfig.password)) {
    return redirectToLogin("invalid_credentials");
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: {
      Location: "/setup"
    }
  });

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: encodeSession({
      workspaceSlug: authConfig.workspaceSlug,
      email: authConfig.email,
      displayName,
      role: ADMIN_ROLE
    }),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });

  return response;
}
