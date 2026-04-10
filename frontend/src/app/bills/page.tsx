import { AppShell } from "@/components/app-shell";
import { BillsScreen } from "@/features/bills/bills-screen";
import { requireSession } from "@/lib/session";

export default async function BillsPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Bills"
      subtitle="Saved bills, recent history, and payment visibility including udhaar."
    >
      <BillsScreen />
    </AppShell>
  );
}
