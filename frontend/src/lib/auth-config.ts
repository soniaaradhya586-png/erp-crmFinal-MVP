import { timingSafeEqual } from "node:crypto";

const DEFAULT_ADMIN_NAME = "Shop Admin";

export type AdminAuthConfig = {
  workspaceSlug: string;
  email: string;
  password: string;
  sessionSecret: string;
};

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function normalizeWorkspaceSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAdminAuthConfig(): AdminAuthConfig | null {
  const workspaceSlug = normalizeWorkspaceSlug(process.env.ADMIN_WORKSPACE_SLUG ?? "");
  const email = normalizeEmail(process.env.ADMIN_EMAIL ?? "");
  const password = process.env.ADMIN_PASSWORD ?? "";
  const sessionSecret = process.env.SESSION_SECRET ?? "";

  if (!workspaceSlug || !email || !password || !sessionSecret) {
    return null;
  }

  return {
    workspaceSlug,
    email,
    password,
    sessionSecret
  };
}

export function normalizeDisplayName(value: string) {
  const displayName = value.trim();
  return displayName || process.env.ADMIN_DISPLAY_NAME?.trim() || DEFAULT_ADMIN_NAME;
}

export function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}
