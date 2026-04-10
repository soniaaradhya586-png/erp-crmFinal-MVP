import { Reminder, RetailBill, RetailCustomer, RetailPayment, RetailProduct, RetailState, ShopProfile, StockAdjustment } from "@/lib/retail/types";

function isoAtOffset(now: Date, dayOffset: number, hours: number, minutes: number) {
  const next = new Date(now);
  next.setDate(now.getDate() + dayOffset);
  next.setHours(hours, minutes, 0, 0);
  return next.toISOString();
}

const profile: ShopProfile = {
  shopName: "Sonia Retail Mart",
  address: "12 Market Road, Pune",
  phone: "+91 98765 43210",
  gstNumber: "27ABCDE1234F1Z5",
  invoicePrefix: "SRM",
  currency: "INR"
};

const products: RetailProduct[] = [
  {
    id: "prod-rice-5kg",
    name: "Basmati Rice 5kg",
    sku: "RICE-5KG",
    price: 340,
    taxRate: 5,
    stockQty: 24,
    reorderLevel: 20,
    tracksStock: true,
    vendorName: "Patel Wholesale",
    category: "Grocery",
    lastUpdatedAt: ""
  },
  {
    id: "prod-oil-1l",
    name: "Sunflower Oil 1L",
    sku: "OIL-1L",
    price: 165,
    taxRate: 5,
    stockQty: 12,
    reorderLevel: 18,
    tracksStock: true,
    vendorName: "Metro Cash and Carry",
    category: "Grocery",
    lastUpdatedAt: ""
  },
  {
    id: "prod-sugar-1kg",
    name: "Sugar 1kg",
    sku: "SUGAR-1KG",
    price: 52,
    taxRate: 5,
    stockQty: 8,
    reorderLevel: 12,
    tracksStock: true,
    vendorName: "Patel Wholesale",
    category: "Grocery",
    lastUpdatedAt: ""
  },
  {
    id: "prod-tea-500g",
    name: "Tea Powder 500g",
    sku: "TEA-500G",
    price: 145,
    taxRate: 5,
    stockQty: 9,
    reorderLevel: 10,
    tracksStock: true,
    vendorName: "Sharma Distributors",
    category: "Beverages",
    lastUpdatedAt: ""
  },
  {
    id: "prod-notebook-a4",
    name: "Notebook A4",
    sku: "NOTE-A4",
    price: 65,
    taxRate: 12,
    stockQty: 40,
    reorderLevel: 15,
    tracksStock: false,
    vendorName: "City Stationery Hub",
    category: "Stationery",
    lastUpdatedAt: ""
  },
  {
    id: "prod-atta-10kg",
    name: "Atta 10kg",
    sku: "ATTA-10KG",
    price: 420,
    taxRate: 5,
    stockQty: 14,
    reorderLevel: 10,
    tracksStock: true,
    vendorName: "Fresh Foods Supply",
    category: "Grocery",
    lastUpdatedAt: ""
  }
];

const customers: RetailCustomer[] = [
  {
    id: "cust-anita",
    name: "Anita Boutique",
    phone: "+91 98901 11223",
    area: "Camp",
    balance: 4200,
    whatsappOptIn: true,
    notes: "Prefers WhatsApp reminder before noon.",
    lastPaymentAt: ""
  },
  {
    id: "cust-rahul",
    name: "Rahul Electronics",
    phone: "+91 98220 44551",
    area: "Bibwewadi",
    balance: 2650,
    whatsappOptIn: true,
    notes: "Owner usually confirms payment in evening.",
    lastPaymentAt: ""
  },
  {
    id: "cust-sai",
    name: "Sai Kirana",
    phone: "+91 99703 66211",
    area: "Katraj",
    balance: 6980,
    whatsappOptIn: false,
    notes: "Needs split payment follow-up.",
    lastPaymentAt: ""
  },
  {
    id: "cust-meera",
    name: "Meera Fashions",
    phone: "+91 98909 33114",
    area: "Hadapsar",
    balance: 1540,
    whatsappOptIn: true,
    notes: "Usually pays after delivery confirmation.",
    lastPaymentAt: ""
  }
];

const bills: RetailBill[] = [
  {
    id: "bill-1044",
    billNumber: "SRM-1044",
    customerId: "cust-meera",
    customerName: "Meera Fashions",
    paymentMode: "UPI",
    note: "Paid after delivery confirmation.",
    createdAt: "",
    items: [
      {
        productId: "prod-notebook-a4",
        name: "Notebook A4",
        quantity: 5,
        unitPrice: 65,
        taxRate: 12,
        lineTotal: 364
      }
    ],
    subtotal: 325,
    taxTotal: 39,
    total: 364
  },
  {
    id: "bill-1043",
    billNumber: "SRM-1043",
    customerId: "cust-anita",
    customerName: "Anita Boutique",
    paymentMode: "UDHAAR",
    note: "Part payment promised tomorrow.",
    createdAt: "",
    items: [
      {
        productId: "prod-rice-5kg",
        name: "Basmati Rice 5kg",
        quantity: 2,
        unitPrice: 340,
        taxRate: 5,
        lineTotal: 714
      },
      {
        productId: "prod-oil-1l",
        name: "Sunflower Oil 1L",
        quantity: 1,
        unitPrice: 165,
        taxRate: 5,
        lineTotal: 173.25
      }
    ],
    subtotal: 845,
    taxTotal: 42.25,
    total: 887.25
  },
  {
    id: "bill-1042",
    billNumber: "SRM-1042",
    customerName: "Walk-in",
    paymentMode: "UPI",
    note: "Quick counter sale.",
    createdAt: "",
    items: [
      {
        productId: "prod-oil-1l",
        name: "Sunflower Oil 1L",
        quantity: 4,
        unitPrice: 165,
        taxRate: 5,
        lineTotal: 693
      },
      {
        productId: "prod-sugar-1kg",
        name: "Sugar 1kg",
        quantity: 10,
        unitPrice: 52,
        taxRate: 5,
        lineTotal: 546
      }
    ],
    subtotal: 1180,
    taxTotal: 59,
    total: 1239
  },
  {
    id: "bill-1041",
    billNumber: "SRM-1041",
    customerId: "cust-rahul",
    customerName: "Rahul Electronics",
    paymentMode: "CARD",
    note: "Corporate office order.",
    createdAt: "",
    items: [
      {
        productId: "prod-notebook-a4",
        name: "Notebook A4",
        quantity: 10,
        unitPrice: 65,
        taxRate: 12,
        lineTotal: 728
      }
    ],
    subtotal: 650,
    taxTotal: 78,
    total: 728
  },
  {
    id: "bill-1040",
    billNumber: "SRM-1040",
    customerName: "Walk-in",
    paymentMode: "CASH",
    note: "Morning grocery basket.",
    createdAt: "",
    items: [
      {
        productId: "prod-rice-5kg",
        name: "Basmati Rice 5kg",
        quantity: 1,
        unitPrice: 340,
        taxRate: 5,
        lineTotal: 357
      },
      {
        productId: "prod-sugar-1kg",
        name: "Sugar 1kg",
        quantity: 4,
        unitPrice: 52,
        taxRate: 5,
        lineTotal: 218.4
      },
      {
        productId: "prod-tea-500g",
        name: "Tea Powder 500g",
        quantity: 2,
        unitPrice: 145,
        taxRate: 5,
        lineTotal: 304.5
      }
    ],
    subtotal: 838,
    taxTotal: 41.9,
    total: 879.9
  }
];

const payments: RetailPayment[] = [
  {
    id: "pay-501",
    customerId: "cust-anita",
    customerName: "Anita Boutique",
    amount: 1000,
    mode: "CASH",
    note: "Part payment logged in ledger.",
    createdAt: ""
  },
  {
    id: "pay-502",
    customerId: "cust-sai",
    customerName: "Sai Kirana",
    amount: 400,
    mode: "CASH",
    note: "Collected after morning delivery.",
    createdAt: ""
  },
  {
    id: "pay-503",
    customerId: "cust-rahul",
    customerName: "Rahul Electronics",
    amount: 1250,
    mode: "UPI",
    note: "Confirmed by office manager.",
    createdAt: ""
  },
  {
    id: "pay-504",
    customerId: "cust-meera",
    customerName: "Meera Fashions",
    amount: 600,
    mode: "UPI",
    note: "Collected after reminder.",
    createdAt: ""
  }
];

const stockAdjustments: StockAdjustment[] = [
  {
    id: "adj-701",
    productId: "prod-sugar-1kg",
    productName: "Sugar 1kg",
    quantityDelta: -2,
    reason: "Damaged stock",
    note: "Two packs torn during unloading.",
    createdAt: ""
  },
  {
    id: "adj-702",
    productId: "prod-rice-5kg",
    productName: "Basmati Rice 5kg",
    quantityDelta: 10,
    reason: "Supplier delivery received",
    note: "Morning delivery from Patel Wholesale.",
    createdAt: ""
  },
  {
    id: "adj-703",
    productId: "prod-oil-1l",
    productName: "Sunflower Oil 1L",
    quantityDelta: -1,
    reason: "Counter mismatch correction",
    note: "Adjusted after shelf count.",
    createdAt: ""
  },
  {
    id: "adj-704",
    productId: "prod-notebook-a4",
    productName: "Notebook A4",
    quantityDelta: 6,
    reason: "Back-room refill",
    note: "Moved fresh stock to front rack.",
    createdAt: ""
  }
];

const reminders: Reminder[] = [
  {
    id: "rem-801",
    customerId: "cust-anita",
    customerName: "Anita Boutique",
    phone: "+91 98901 11223",
    dueAmount: 4200,
    channel: "WHATSAPP",
    scheduledAt: "",
    status: "NEEDS_REVIEW",
    note: "Share bill copy and ask for part payment today."
  },
  {
    id: "rem-802",
    customerId: "cust-rahul",
    customerName: "Rahul Electronics",
    phone: "+91 98220 44551",
    dueAmount: 2650,
    channel: "CALL",
    scheduledAt: "",
    status: "READY",
    note: "Confirm evening pickup and payment timing."
  },
  {
    id: "rem-803",
    customerId: "cust-meera",
    customerName: "Meera Fashions",
    phone: "+91 98909 33114",
    dueAmount: 1540,
    channel: "WHATSAPP",
    scheduledAt: "",
    status: "READY",
    note: "Friendly reminder after 5 PM."
  }
];

export function createEmptyRetailState(): RetailState {
  return {
    setupCompleted: false,
    profile: {
      shopName: "",
      address: "",
      phone: "",
      gstNumber: "",
      invoicePrefix: "",
      currency: "INR"
    },
    products: [],
    customers: [],
    bills: [],
    payments: [],
    stockAdjustments: [],
    reminders: []
  };
}

export function createSeedRetailState(now = new Date()): RetailState {
  return {
    setupCompleted: true,
    profile: { ...profile },
    products: products.map((item, index) => ({
      ...item,
      lastUpdatedAt: [
        isoAtOffset(now, -1, 18, 15),
        isoAtOffset(now, 0, 11, 45),
        isoAtOffset(now, 0, 8, 35),
        isoAtOffset(now, -1, 16, 10),
        isoAtOffset(now, 0, 14, 5),
        isoAtOffset(now, -2, 13, 20)
      ][index]
    })),
    customers: customers.map((item, index) => ({
      ...item,
      lastPaymentAt: [
        isoAtOffset(now, -2, 15, 30),
        isoAtOffset(now, -4, 18, 0),
        isoAtOffset(now, -5, 12, 0),
        isoAtOffset(now, -1, 17, 45)
      ][index]
    })),
    bills: [
      { ...bills[0], createdAt: isoAtOffset(now, 0, 19, 5) },
      { ...bills[1], createdAt: isoAtOffset(now, 0, 18, 40) },
      { ...bills[2], createdAt: isoAtOffset(now, 0, 17, 50) },
      { ...bills[3], createdAt: isoAtOffset(now, 0, 13, 15) },
      { ...bills[4], createdAt: isoAtOffset(now, -1, 10, 20) }
    ],
    payments: [
      { ...payments[0], createdAt: isoAtOffset(now, 0, 10, 45) },
      { ...payments[1], createdAt: isoAtOffset(now, 0, 14, 30) },
      { ...payments[2], createdAt: isoAtOffset(now, 0, 9, 20) },
      { ...payments[3], createdAt: isoAtOffset(now, 0, 12, 10) }
    ],
    stockAdjustments: [
      { ...stockAdjustments[0], createdAt: isoAtOffset(now, 0, 8, 35) },
      { ...stockAdjustments[1], createdAt: isoAtOffset(now, 0, 9, 10) },
      { ...stockAdjustments[2], createdAt: isoAtOffset(now, 0, 11, 45) },
      { ...stockAdjustments[3], createdAt: isoAtOffset(now, 0, 14, 5) }
    ],
    reminders: [
      { ...reminders[0], scheduledAt: isoAtOffset(now, 0, 11, 15) },
      { ...reminders[1], scheduledAt: isoAtOffset(now, 0, 16, 0) },
      { ...reminders[2], scheduledAt: isoAtOffset(now, 0, 17, 30) }
    ]
  };
}
