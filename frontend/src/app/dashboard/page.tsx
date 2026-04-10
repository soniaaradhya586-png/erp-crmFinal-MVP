import { AppShell } from "@/components/app-shell";
import { DashboardScreen } from "@/features/dashboard/dashboard-screen";
import { requireSession } from "@/lib/session";

export default async function DashboardPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Dashboard"
      subtitle="Daily sales, udhaar, and stock overview for the active workspace."
    >
      <DashboardScreen />
    </AppShell>
  );
}
