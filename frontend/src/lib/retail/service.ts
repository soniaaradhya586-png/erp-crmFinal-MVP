import {
  AddCustomerInput,
  AddProductInput,
  AdjustStockInput,
  CreateBillInput,
  PaymentMode,
  RecordPaymentInput,
  Reminder,
  RetailBill,
  RetailCustomer,
  RetailProduct,
  RetailState,
  ShopProfile,
  Tone
} from "@/lib/retail/types";

function createId(prefix: string) {
  const cryptoApi = globalThis.crypto;

  if (cryptoApi?.randomUUID) {
    return `${prefix}-${cryptoApi.randomUUID()}`;
  }

  if (cryptoApi?.getRandomValues) {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    const token = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
    return `${prefix}-${token}`;
  }

  const token = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${token}`;
}

function sameDay(left: string, right: Date) {
  const leftDate = new Date(left);
  return leftDate.toDateString() === right.toDateString();
}

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100;
}

function normalizeCurrency(value: string) {
  const next = value.trim().toUpperCase();
  return next || "INR";
}

function buildInvoicePrefix(shopName: string, invoicePrefix: string) {
  const manualPrefix = invoicePrefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (manualPrefix) {
    return manualPrefix.slice(0, 8);
  }

  const generatedPrefix = shopName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((segment) => segment[0])
    .join("")
    .slice(0, 4);

  return generatedPrefix || "SHOP";
}

function normalizeProfile(profile: ShopProfile): ShopProfile {
  const shopName = profile.shopName.trim();

  return {
    shopName,
    address: profile.address.trim(),
    phone: profile.phone.trim(),
    gstNumber: profile.gstNumber.trim().toUpperCase(),
    invoicePrefix: buildInvoicePrefix(shopName, profile.invoicePrefix),
    currency: normalizeCurrency(profile.currency)
  };
}

function buildLineTotal(quantity: number, unitPrice: number, taxRate: number) {
  const subtotal = quantity * unitPrice;
  const tax = subtotal * (taxRate / 100);
  return roundCurrency(subtotal + tax);
}

function nextBillSequence(state: RetailState) {
  const highest = state.bills.reduce((max, bill) => {
    const match = bill.billNumber.match(/(\d+)$/);
    const numeric = match ? Number(match[1]) : 1000;
    return Math.max(max, numeric);
  }, 1000);

  return highest + 1;
}

function scheduleReminder(date = new Date()) {
  const next = new Date(date);
  if (next.getHours() >= 17) {
    next.setDate(next.getDate() + 1);
    next.setHours(10, 0, 0, 0);
    return next.toISOString();
  }

  next.setHours(17, 30, 0, 0);
  return next.toISOString();
}

function balanceTone(balance: number): Tone {
  if (balance >= 4000) {
    return "danger";
  }
  if (balance >= 1500) {
    return "warning";
  }
  return "success";
}

function stockTone(product: RetailProduct): Tone {
  if (!product.tracksStock) {
    return "neutral";
  }
  if (product.stockQty <= product.reorderLevel * 0.75) {
    return "danger";
  }
  if (product.stockQty <= product.reorderLevel) {
    return "warning";
  }
  return "success";
}

export function formatCurrency(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: normalizeCurrency(currency),
    maximumFractionDigits: 2
  }).format(value);
}

export function formatDateLabel(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short"
  }).format(new Date(value));
}

export function formatDateTimeLabel(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatTimeLabel(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatReadableDateTime(value: string) {
  return value ? formatDateTimeLabel(value) : "Not available";
}

export function getActiveProducts(state: RetailState) {
  return [...state.products].sort((left, right) => left.name.localeCompare(right.name));
}

export function getLowStockProducts(state: RetailState) {
  return state.products
    .filter((product) => product.tracksStock && product.stockQty <= product.reorderLevel)
    .sort((left, right) => left.stockQty - right.stockQty)
    .map((product) => ({
      ...product,
      tone: stockTone(product)
    }));
}

export function getOutstandingCustomers(state: RetailState) {
  return [...state.customers]
    .filter((customer) => customer.balance > 0)
    .sort((left, right) => right.balance - left.balance)
    .map((customer) => ({
      ...customer,
      tone: balanceTone(customer.balance)
    }));
}

export function getRecentBills(state: RetailState) {
  return [...state.bills].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

export function getRecentPayments(state: RetailState) {
  return [...state.payments].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

export function getRecentAdjustments(state: RetailState) {
  return [...state.stockAdjustments].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

export function getReminderQueue(state: RetailState) {
  return [...state.reminders].sort(
    (left, right) => new Date(left.scheduledAt).getTime() - new Date(right.scheduledAt).getTime()
  );
}

export function getDashboardMetrics(state: RetailState) {
  const now = new Date();
  const todaysBills = state.bills.filter((bill) => sameDay(bill.createdAt, now));
  const todaysPayments = state.payments.filter((payment) => sameDay(payment.createdAt, now));
  const totalSales = todaysBills.reduce((sum, bill) => sum + bill.total, 0);
  const collections = todaysPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const outstanding = state.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const lowStockCount = getLowStockProducts(state).length;

  return [
    {
      label: "Today's Sales",
      value: formatCurrency(totalSales, state.profile.currency),
      detail: `${todaysBills.length} bills closed`
    },
    {
      label: "Collections Today",
      value: formatCurrency(collections, state.profile.currency),
      detail: `${todaysPayments.length} ledger payments logged`
    },
    {
      label: "Pending Udhaar",
      value: formatCurrency(outstanding, state.profile.currency),
      detail: `${getOutstandingCustomers(state).length} customers pending`
    },
    {
      label: "Low Stock Items",
      value: String(lowStockCount),
      detail: lowStockCount === 0 ? "No urgent reorders" : "Needs reorder attention"
    }
  ];
}

export function getCustomerMetrics(state: RetailState) {
  const now = new Date();
  const todaysPayments = state.payments.filter((payment) => sameDay(payment.createdAt, now));
  const dueToday = getReminderQueue(state).filter((reminder) => sameDay(reminder.scheduledAt, now));
  const outstanding = state.customers.reduce((sum, customer) => sum + customer.balance, 0);
  const collected = todaysPayments.reduce((sum, payment) => sum + payment.amount, 0);

  return [
    {
      label: "Total Udhaar",
      value: formatCurrency(outstanding, state.profile.currency),
      detail: `${getOutstandingCustomers(state).length} active ledger customers`
    },
    {
      label: "Due Today",
      value: String(dueToday.length),
      detail: formatCurrency(dueToday.reduce((sum, item) => sum + item.dueAmount, 0), state.profile.currency)
    },
    {
      label: "Payments Logged",
      value: String(todaysPayments.length),
      detail: formatCurrency(collected, state.profile.currency)
    },
    {
      label: "Reminder Queue",
      value: String(state.reminders.filter((reminder) => reminder.status !== "SENT").length),
      detail: `${state.reminders.filter((reminder) => reminder.channel === "WHATSAPP").length} WhatsApp ready`
    }
  ];
}

export function getStockMetrics(state: RetailState) {
  const tracked = state.products.filter((product) => product.tracksStock);
  const lowStock = getLowStockProducts(state);
  const todaysAdjustments = state.stockAdjustments.filter((entry) => sameDay(entry.createdAt, new Date()));
  const incomingValue = tracked
    .filter((product) => product.stockQty <= product.reorderLevel)
    .reduce((sum, product) => {
      const suggestedQty = Math.max(product.reorderLevel * 2 - product.stockQty, 0);
      return sum + suggestedQty * product.price;
    }, 0);

  return [
    {
      label: "Tracked Products",
      value: String(tracked.length),
      detail: `${state.products.length} total sellable items`
    },
    {
      label: "Low Stock",
      value: String(lowStock.length),
      detail: lowStock.length === 0 ? "No urgent items" : "Review before the evening rush"
    },
    {
      label: "Adjustments Today",
      value: String(todaysAdjustments.length),
      detail: "Manual corrections and receipts"
    },
    {
      label: "Reorder Value",
      value: formatCurrency(incomingValue, state.profile.currency),
      detail: "Approximate next purchase"
    }
  ];
}

export function getPaymentModeSummary(state: RetailState) {
  const grouped = new Map<PaymentMode, { count: number; amount: number }>();

  state.bills.forEach((bill) => {
    const current = grouped.get(bill.paymentMode) ?? { count: 0, amount: 0 };
    current.count += 1;
    current.amount += bill.total;
    grouped.set(bill.paymentMode, current);
  });

  return [...grouped.entries()]
    .map(([mode, value]) => ({
      mode,
      count: value.count,
      amount: formatCurrency(value.amount, state.profile.currency),
      detail: `${value.count} bills`
    }))
    .sort((left, right) => right.count - left.count)
    .map(({ count: _count, ...entry }) => entry);
}

export function getDashboardFocusItems(state: RetailState) {
  const customers = getOutstandingCustomers(state).slice(0, 2).map((customer) => ({
    title: `${customer.name} follow-up`,
    detail: `${formatCurrency(customer.balance, state.profile.currency)} pending. ${customer.notes}`,
    badge: "Collection",
    tone: customer.tone
  }));

  const stock = getLowStockProducts(state).slice(0, 2).map((product) => ({
    title: `${product.name} low stock`,
    detail: `${product.stockQty} left, reorder at ${product.reorderLevel}. Vendor: ${product.vendorName}.`,
    badge: "Stock",
    tone: product.tone
  }));

  return [...customers, ...stock].slice(0, 4);
}

export function getInventorySnapshot(state: RetailState) {
  return getActiveProducts(state).map((product) => ({
    ...product,
    tone: stockTone(product)
  }));
}

export function getReorderSuggestions(state: RetailState) {
  const grouped = new Map<
    string,
    {
      vendor: string;
      items: string[];
      amount: number;
    }
  >();

  getLowStockProducts(state).forEach((product) => {
    const current = grouped.get(product.vendorName) ?? {
      vendor: product.vendorName,
      items: [],
      amount: 0
    };

    current.items.push(product.name);
    current.amount += Math.max(product.reorderLevel * 2 - product.stockQty, 1) * product.price;
    grouped.set(product.vendorName, current);
  });

  return [...grouped.values()].map((entry, index) => ({
    ...entry,
    eta: index % 2 === 0 ? "Expected tomorrow morning" : "Expected today by 7 PM",
    amountLabel: formatCurrency(entry.amount, state.profile.currency),
    status: index === 0 ? "Needs confirmation" : "On the way",
    tone: index === 0 ? ("warning" as const) : ("success" as const)
  }));
}

export function buildBillingPreview(
  state: RetailState,
  items: Array<{
    productId: string;
    quantity: number;
  }>
) {
  const previewItems = items
    .map((item) => {
      const product = state.products.find((entry) => entry.id === item.productId);
      if (!product || item.quantity <= 0) {
        return null;
      }

      const lineTotal = buildLineTotal(item.quantity, product.price, product.taxRate);

      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        taxRate: product.taxRate,
        lineTotal
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const subtotal = roundCurrency(
    previewItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  );
  const total = roundCurrency(previewItems.reduce((sum, item) => sum + item.lineTotal, 0));
  const taxTotal = roundCurrency(total - subtotal);

  return {
    items: previewItems,
    subtotal,
    taxTotal,
    total
  };
}

export function createBillMutation(state: RetailState, input: CreateBillInput) {
  const now = new Date().toISOString();
  const preview = buildBillingPreview(state, input.items);
  const customer = input.customerId
    ? state.customers.find((entry) => entry.id === input.customerId)
    : undefined;

  const bill: RetailBill = {
    id: createId("bill"),
    billNumber: `${state.profile.invoicePrefix}-${nextBillSequence(state)}`,
    customerId: customer?.id,
    customerName: customer?.name ?? "Walk-in",
    paymentMode: input.paymentMode,
    note: input.note.trim(),
    createdAt: now,
    items: preview.items,
    subtotal: preview.subtotal,
    taxTotal: preview.taxTotal,
    total: preview.total
  };

  const nextProducts = state.products.map((product) => {
    const line = input.items.find((item) => item.productId === product.id);
    if (!line || !product.tracksStock) {
      return product;
    }

    return {
      ...product,
      stockQty: Math.max(0, product.stockQty - line.quantity),
      lastUpdatedAt: now
    };
  });

  let nextCustomers = state.customers;
  let nextReminders = state.reminders;

  if (input.paymentMode === "UDHAAR" && customer) {
    nextCustomers = state.customers.map((entry) =>
      entry.id === customer.id
        ? {
            ...entry,
            balance: roundCurrency(entry.balance + preview.total)
          }
        : entry
    );

    const reminder: Reminder = {
      id: createId("reminder"),
      customerId: customer.id,
      customerName: customer.name,
      phone: customer.phone,
      dueAmount: roundCurrency(customer.balance + preview.total),
      channel: customer.whatsappOptIn ? "WHATSAPP" : "CALL",
      scheduledAt: scheduleReminder(new Date()),
      status: customer.whatsappOptIn ? "READY" : "NEEDS_REVIEW",
      note: `Follow up for ${bill.billNumber}. ${input.note.trim() || "Collect pending balance."}`
    };

    nextReminders = [reminder, ...state.reminders];
  }

  return {
    state: {
      ...state,
      bills: [bill, ...state.bills],
      products: nextProducts,
      customers: nextCustomers,
      reminders: nextReminders
    },
    bill
  };
}

export function addCustomerMutation(state: RetailState, input: AddCustomerInput) {
  const customer: RetailCustomer = {
    id: createId("customer"),
    name: input.name.trim(),
    phone: input.phone.trim(),
    area: input.area.trim(),
    balance: 0,
    whatsappOptIn: input.whatsappOptIn,
    notes: input.notes.trim()
  };

  return {
    ...state,
    customers: [customer, ...state.customers]
  };
}

export function addProductMutation(state: RetailState, input: AddProductInput) {
  const now = new Date().toISOString();
  const product: RetailProduct = {
    id: createId("product"),
    name: input.name.trim(),
    sku: input.sku.trim().toUpperCase(),
    price: roundCurrency(input.price),
    taxRate: roundCurrency(input.taxRate),
    stockQty: Math.max(0, Math.floor(input.stockQty)),
    reorderLevel: Math.max(0, Math.floor(input.reorderLevel)),
    tracksStock: input.tracksStock,
    vendorName: input.vendorName.trim(),
    category: input.category.trim(),
    lastUpdatedAt: now
  };

  return {
    ...state,
    products: [product, ...state.products]
  };
}

export function adjustStockMutation(state: RetailState, input: AdjustStockInput) {
  const now = new Date().toISOString();
  const product = state.products.find((entry) => entry.id === input.productId);
  if (!product) {
    return state;
  }

  const adjustment = {
    id: createId("adjustment"),
    productId: product.id,
    productName: product.name,
    quantityDelta: Math.trunc(input.quantityDelta),
    reason: input.reason.trim(),
    note: input.note.trim(),
    createdAt: now
  };

  return {
    ...state,
    products: state.products.map((entry) =>
      entry.id === product.id
        ? {
            ...entry,
            stockQty: Math.max(0, entry.stockQty + adjustment.quantityDelta),
            lastUpdatedAt: now
          }
        : entry
    ),
    stockAdjustments: [adjustment, ...state.stockAdjustments]
  };
}

export function recordPaymentMutation(state: RetailState, input: RecordPaymentInput) {
  const customer = state.customers.find((entry) => entry.id === input.customerId);
  if (!customer) {
    return state;
  }

  const now = new Date().toISOString();
  const payment = {
    id: createId("payment"),
    customerId: customer.id,
    customerName: customer.name,
    amount: roundCurrency(input.amount),
    mode: input.mode,
    note: input.note.trim(),
    createdAt: now
  };

  const nextBalance = Math.max(0, roundCurrency(customer.balance - payment.amount));

  return {
    ...state,
    customers: state.customers.map((entry) =>
      entry.id === customer.id
        ? {
            ...entry,
            balance: nextBalance,
            lastPaymentAt: now
          }
        : entry
    ),
    payments: [payment, ...state.payments],
    reminders: state.reminders.map((entry) =>
      entry.customerId === customer.id && entry.status !== "SENT"
        ? {
            ...entry,
            dueAmount: nextBalance,
            status: nextBalance === 0 ? ("SENT" as const) : entry.status
          }
        : entry
    )
  };
}

export function updateProfileMutation(state: RetailState, profile: ShopProfile) {
  return {
    ...state,
    setupCompleted: true,
    profile: normalizeProfile(profile)
  };
}

export function markReminderSentMutation(state: RetailState, reminderId: string) {
  return {
    ...state,
    reminders: state.reminders.map((reminder) =>
      reminder.id === reminderId
        ? {
            ...reminder,
            status: "SENT" as const
          }
        : reminder
      )
  };
}

function formatReadableList<T>(items: T[], emptyMessage: string, formatter: (item: T, index: number) => string) {
  if (items.length === 0) {
    return emptyMessage;
  }

  return items.map(formatter).join("\n");
}

export function buildReadableBackup(state: RetailState, exportedAt = new Date()) {
  const { profile } = state;

  return [
    "Retail ERP CRM Backup",
    `Exported at: ${exportedAt.toLocaleString("en-IN")}`,
    "",
    "Shop Profile",
    `Shop name: ${profile.shopName || "Not set"}`,
    `Phone: ${profile.phone || "Not set"}`,
    `Address: ${profile.address || "Not set"}`,
    `GST number: ${profile.gstNumber || "Not set"}`,
    `Invoice prefix: ${profile.invoicePrefix || "Not set"}`,
    `Currency: ${profile.currency || "INR"}`,
    "",
    "Products",
    formatReadableList(
      state.products,
      "No products saved.",
      (product, index) =>
        `${index + 1}. ${product.name} | SKU ${product.sku} | Price ${formatCurrency(product.price, profile.currency)} | Stock ${product.stockQty} | Reorder at ${product.reorderLevel}`
    ),
    "",
    "Customers",
    formatReadableList(
      state.customers,
      "No customers saved.",
      (customer, index) =>
        `${index + 1}. ${customer.name} | Phone ${customer.phone || "Not set"} | Area ${customer.area || "Not set"} | Balance ${formatCurrency(customer.balance, profile.currency)}`
    ),
    "",
    "Bills",
    formatReadableList(
      state.bills,
      "No bills saved.",
      (bill, index) =>
        `${index + 1}. ${bill.billNumber} | ${bill.customerName} | ${bill.paymentMode} | ${formatCurrency(bill.total, profile.currency)} | ${formatReadableDateTime(bill.createdAt)}`
    ),
    "",
    "Payments",
    formatReadableList(
      state.payments,
      "No payments saved.",
      (payment, index) =>
        `${index + 1}. ${payment.customerName} | ${formatCurrency(payment.amount, profile.currency)} | ${payment.mode} | ${formatReadableDateTime(payment.createdAt)}`
    ),
    "",
    "Stock Adjustments",
    formatReadableList(
      state.stockAdjustments,
      "No stock adjustments saved.",
      (entry, index) =>
        `${index + 1}. ${entry.productName} | Change ${entry.quantityDelta} | ${entry.reason} | ${formatReadableDateTime(entry.createdAt)}`
    ),
    "",
    "Reminders",
    formatReadableList(
      state.reminders,
      "No reminders saved.",
      (reminder, index) =>
        `${index + 1}. ${reminder.customerName} | ${formatCurrency(reminder.dueAmount, profile.currency)} due | ${reminder.channel} | ${reminder.status}`
    ),
    ""
  ].join("\n");
}
