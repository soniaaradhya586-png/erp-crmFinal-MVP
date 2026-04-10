import type { Route } from "next";

export const navigationItems: ReadonlyArray<{
  href: Route;
  label: string;
  description: string;
}> = [
  {
    href: "/dashboard" as Route,
    label: "Dashboard",
    description: "Sales, udhaar, and stock overview"
  },
  {
    href: "/billing" as Route,
    label: "Billing",
    description: "Counter billing workspace"
  },
  {
    href: "/customers" as Route,
    label: "Customers",
    description: "Udhaar balances and reminders"
  },
  {
    href: "/products" as Route,
    label: "Stock",
    description: "Products, quantity, and low-stock queue"
  },
  {
    href: "/bills" as Route,
    label: "Bills",
    description: "Transactions and payment summary"
  },
  {
    href: "/settings" as Route,
    label: "Settings",
    description: "Shop profile and admin settings"
  }
];
