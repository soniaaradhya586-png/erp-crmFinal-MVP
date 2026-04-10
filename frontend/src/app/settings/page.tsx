import { AppShell } from "@/components/app-shell";
import { SettingsScreen } from "@/features/settings/settings-screen";
import { requireSession } from "@/lib/session";

export default async function SettingsPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Settings"
      subtitle="Shop profile and workspace data."
    >
      <SettingsScreen />
    </AppShell>
  );
}
