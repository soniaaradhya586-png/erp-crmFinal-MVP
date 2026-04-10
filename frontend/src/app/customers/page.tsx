import { AppShell } from "@/components/app-shell";
import { CustomersScreen } from "@/features/customers/customers-screen";
import { requireSession } from "@/lib/session";

export default async function CustomersPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Customers"
      subtitle="Simple udhaar tracking, payment entries, and reminder follow-up for daily retail use."
    >
      <CustomersScreen />
    </AppShell>
  );
}
