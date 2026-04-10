import { createHmac } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ADMIN_ROLE, SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import { getAdminAuthConfig, safeCompare } from "@/lib/auth-config";

export type AppSession = {
  workspaceSlug: string;
  email: string;
  displayName: string;
  role: typeof ADMIN_ROLE;
};

function signSessionPayload(payload: string, sessionSecret: string) {
  return createHmac("sha256", sessionSecret).update(payload).digest("base64url");
}

export function encodeSession(session: AppSession) {
  const authConfig = getAdminAuthConfig();
  if (!authConfig) {
    throw new Error("Admin authentication environment is not configured.");
  }

  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const signature = signSessionPayload(payload, authConfig.sessionSecret);

  return `${payload}.${signature}`;
}

export function decodeSession(value: string): AppSession | null {
  const authConfig = getAdminAuthConfig();
  if (!authConfig) {
    return null;
  }

  const [payload, signature, ...rest] = value.split(".");
  if (!payload || !signature || rest.length > 0) {
    return null;
  }

  const expectedSignature = signSessionPayload(payload, authConfig.sessionSecret);
  if (!safeCompare(signature, expectedSignature)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<AppSession>;
    const displayName = parsed.displayName?.trim();

    if (
      parsed.workspaceSlug !== authConfig.workspaceSlug ||
      parsed.email !== authConfig.email ||
      typeof displayName !== "string" ||
      !displayName ||
      parsed.role !== ADMIN_ROLE
    ) {
      return null;
    }

    return {
      workspaceSlug: authConfig.workspaceSlug,
      email: authConfig.email,
      displayName,
      role: ADMIN_ROLE
    };
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawSession) {
    return null;
  }

  return decodeSession(rawSession);
}

export async function requireSession() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}
