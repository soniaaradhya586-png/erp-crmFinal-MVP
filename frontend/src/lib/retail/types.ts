export type PaymentMode = "CASH" | "UPI" | "CARD" | "UDHAAR";

export type ReminderChannel = "WHATSAPP" | "CALL";

export type ReminderStatus = "READY" | "NEEDS_REVIEW" | "SENT";

export type Tone = "neutral" | "success" | "warning" | "danger";

export type ShopProfile = {
  shopName: string;
  address: string;
  phone: string;
  gstNumber: string;
  invoicePrefix: string;
  currency: string;
};

export type RetailProduct = {
  id: string;
  name: string;
  sku: string;
  price: number;
  taxRate: number;
  stockQty: number;
  reorderLevel: number;
  tracksStock: boolean;
  vendorName: string;
  category: string;
  lastUpdatedAt: string;
};

export type RetailCustomer = {
  id: string;
  name: string;
  phone: string;
  area: string;
  balance: number;
  whatsappOptIn: boolean;
  notes: string;
  lastPaymentAt?: string;
};

export type RetailBillItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineTotal: number;
};

export type RetailBill = {
  id: string;
  billNumber: string;
  customerId?: string;
  customerName: string;
  paymentMode: PaymentMode;
  note: string;
  createdAt: string;
  items: RetailBillItem[];
  subtotal: number;
  taxTotal: number;
  total: number;
};

export type RetailPayment = {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  mode: PaymentMode;
  note: string;
  createdAt: string;
};

export type StockAdjustment = {
  id: string;
  productId: string;
  productName: string;
  quantityDelta: number;
  reason: string;
  note: string;
  createdAt: string;
};

export type Reminder = {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  dueAmount: number;
  channel: ReminderChannel;
  scheduledAt: string;
  status: ReminderStatus;
  note: string;
};

export type RetailState = {
  setupCompleted: boolean;
  profile: ShopProfile;
  products: RetailProduct[];
  customers: RetailCustomer[];
  bills: RetailBill[];
  payments: RetailPayment[];
  stockAdjustments: StockAdjustment[];
  reminders: Reminder[];
};

export type CreateBillInput = {
  customerId?: string;
  paymentMode: PaymentMode;
  note: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
};

export type AddCustomerInput = {
  name: string;
  phone: string;
  area: string;
  notes: string;
  whatsappOptIn: boolean;
};

export type AddProductInput = {
  name: string;
  sku: string;
  price: number;
  taxRate: number;
  stockQty: number;
  reorderLevel: number;
  category: string;
  vendorName: string;
  tracksStock: boolean;
};

export type RecordPaymentInput = {
  customerId: string;
  amount: number;
  mode: PaymentMode;
  note: string;
};

export type AdjustStockInput = {
  productId: string;
  quantityDelta: number;
  reason: string;
  note: string;
};
