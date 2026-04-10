"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { AppSession } from "@/lib/session";
import { useRetailData } from "@/lib/retail/provider";

import { ShopProfileForm } from "./shop-profile-form";

type SetupScreenProps = {
  session: AppSession;
};

export function SetupScreen({ session }: SetupScreenProps) {
  const router = useRouter();
  const { hydrated, state, updateProfile } = useRetailData();

  useEffect(() => {
    if (hydrated && state.setupCompleted) {
      router.replace("/dashboard");
    }
  }, [hydrated, router, state.setupCompleted]);

  if (!hydrated) {
    return (
      <main className="setup-shell">
        <section className="setup-panel">
          <p className="eyebrow">Preparing Workspace</p>
          <h1>Loading your shop workspace</h1>
          <p className="setup-copy">Checking whether this login already has saved shop details on this device.</p>
        </section>
      </main>
    );
  }

  if (state.setupCompleted) {
    return null;
  }

  return (
    <main className="setup-shell">
      <section className="setup-panel">
        <div className="setup-intro">
          <p className="eyebrow">New Login Setup</p>
          <h1>Add your shop details before you start billing</h1>
          <p className="setup-copy">
            This runs only the first time a new login opens this workspace on this device.
          </p>
        </div>

        <div className="setup-meta">
          <span>Workspace: {session.workspaceSlug}</span>
          <span>Admin: {session.displayName}</span>
          <span>Email: {session.email}</span>
        </div>

        <ShopProfileForm
          initialProfile={state.profile}
          submitLabel="Save and continue"
          note="You can edit these details later from Settings."
          onSubmit={(profile) => {
            updateProfile(profile);
          }}
        />
      </section>
    </main>
  );
}
