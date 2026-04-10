import type { Metadata } from "next";

import { RetailDataProvider } from "@/lib/retail/provider";
import { getSession } from "@/lib/session";

import "./globals.css";

export const metadata: Metadata = {
  title: "Retail ERP CRM",
  description: "Simple retail billing, udhaar, stock, and daily shop control software for small retailers."
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();

  return (
    <html lang="en">
      <body>
        <RetailDataProvider session={session}>{children}</RetailDataProvider>
      </body>
    </html>
  );
}
