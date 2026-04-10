import { SetupScreen } from "@/features/settings/setup-screen";
import { requireSession } from "@/lib/session";

export default async function SetupPage() {
  const session = await requireSession();

  return <SetupScreen session={session} />;
}
