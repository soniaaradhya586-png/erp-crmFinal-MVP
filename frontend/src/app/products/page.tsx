import { AppShell } from "@/components/app-shell";
import { StockScreen } from "@/features/stock/stock-screen";
import { requireSession } from "@/lib/session";

export default async function ProductsPage() {
  const session = await requireSession();

  return (
    <AppShell
      session={session}
      title="Stock"
      subtitle="Track quantity, low-stock alerts, and simple replenishment without slowing down billing."
    >
      <StockScreen />
    </AppShell>
  );
}
