"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { SectionCard } from "@/components/section-card";
import { useRetailData } from "@/lib/retail/provider";

import { ShopProfileForm } from "./shop-profile-form";

export function SettingsScreen() {
  const router = useRouter();
  const { exportBackup, resetWorkspace, state, updateProfile } = useRetailData();
  const [message, setMessage] = useState("");

  function handleReset() {
    if (
      !window.confirm(
        "Clear all shop information, products, customers, bills, payments, reminders, and stock data from this device?"
      )
    ) {
      return;
    }

    resetWorkspace();
    router.replace("/setup" as never);
  }

  return (
    <section className="settings-stack">
      <SectionCard
        title="Shop Profile"
        description="Update the shop details shown across bills, screens, and printed records."
      >
        <ShopProfileForm
          initialProfile={state.profile}
          submitLabel="Save shop profile"
          message={message}
          onSubmit={(profile) => {
            updateProfile(profile);
            setMessage("Shop profile saved.");
          }}
        />
      </SectionCard>

      <div className="settings-grid">
        <SectionCard
          title="Export Backup"
          description="Download a plain text file that can be opened in any phone or computer."
        >
          <div className="settings-action">
            <strong>Readable backup file</strong>
            <p>
              The download includes shop profile, products, customers, bills, payments, reminders,
              and stock entries in a simple text format.
            </p>
            <button type="button" className="secondary-button" onClick={exportBackup}>
              Download backup
            </button>
          </div>
        </SectionCard>

        <SectionCard
          title="Reset Data"
          description="Use this only when you want to remove everything saved on this device."
        >
          <div className="settings-action settings-action-danger">
            <strong>Clear this application</strong>
            <p>
              This removes all saved information from the current device and sends you back to shop
              setup.
            </p>
            <button type="button" className="ghost-button" onClick={handleReset}>
              Reset data
            </button>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}
