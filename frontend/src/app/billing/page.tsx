import { AppShell } from "@/components/app-shell";
import { BillingScreen } from "@/features/billing/billing-screen";
import { requireSession } from "@/lib/session";

export default async function BillingPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Billing"
      subtitle="Counter billing view focused on speed, readability, and clear shop branding."
    >
      <BillingScreen />
    </AppShell>
  );
}
