"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PropsWithChildren, useEffect } from "react";

import { navigationItems } from "@/lib/navigation";
import { useRetailData } from "@/lib/retail/provider";
import type { AppSession } from "@/lib/session";

type AppShellProps = PropsWithChildren<{
  session: AppSession;
  title: string;
  subtitle: string;
}>;

export function AppShell({ session, title, subtitle, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, state } = useRetailData();

  useEffect(() => {
    if (hydrated && !state.setupCompleted) {
      router.replace("/setup" as never);
    }
  }, [hydrated, router, state.setupCompleted]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Retail ERP CRM</p>
          <h1>Shop Console</h1>
          <p className="muted">Billing, udhaar, stock, and daily control for small retail shops.</p>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          {navigationItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "nav-item nav-item-active" : "nav-item"}
              >
                <span>{item.label}</span>
                <small>{item.description}</small>
              </Link>
            );
          })}
        </nav>

        <div className="workspace-card">
          <p className="eyebrow">Shop Workspace</p>
          <strong>{session.workspaceSlug}</strong>
          <span>{session.displayName}</span>
          <span>{session.email}</span>
        </div>
      </aside>

      <main className="content-area">
        <div className="mobile-shell-header">
          <div className="mobile-shell-meta">
            <p className="eyebrow">Retail ERP CRM</p>
            <strong>{session.workspaceSlug}</strong>
            <span>{session.displayName}</span>
          </div>

          <form action="/api/auth/logout" method="post" className="mobile-signout-form">
            <button type="submit" className="ghost-button">
              Sign out
            </button>
          </form>
        </div>

        <nav className="mobile-nav-grid" aria-label="Primary">
          {navigationItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={active ? "mobile-nav-item mobile-nav-item-active" : "mobile-nav-item"}
              >
                <span>{item.label}</span>
                <small>{item.description}</small>
              </Link>
            );
          })}
        </nav>

        <header className="topbar">
          <div>
            <p className="eyebrow">Admin Only</p>
            <h2>{title}</h2>
            <p className="muted">{subtitle}</p>
          </div>

          <div className="topbar-actions">
            <div className="workspace-pill">
              <strong>{session.workspaceSlug}</strong>
              <span>{session.displayName}</span>
            </div>

            <form action="/api/auth/logout" method="post" className="desktop-signout-form">
              <button type="submit" className="ghost-button">
                Sign out
              </button>
            </form>
          </div>
        </header>

        <section className="page-body">
          {!hydrated || !state.setupCompleted ? (
            <section className="section-card">
              <div className="section-header">
                <div>
                  <h3>Preparing workspace</h3>
                  <p>Checking shop setup for this login before opening the main workspace.</p>
                </div>
              </div>
            </section>
          ) : (
            children
          )}
        </section>
      </main>
    </div>
  );
}
