"use client";

import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

import type { AppSession } from "@/lib/session";
import { createEmptyRetailState } from "@/lib/retail/seed";
import {
  addCustomerMutation,
  addProductMutation,
  adjustStockMutation,
  buildReadableBackup,
  createBillMutation,
  markReminderSentMutation,
  recordPaymentMutation,
  updateProfileMutation
} from "@/lib/retail/service";
import {
  AddCustomerInput,
  AddProductInput,
  AdjustStockInput,
  CreateBillInput,
  RecordPaymentInput,
  RetailState,
  ShopProfile
} from "@/lib/retail/types";

const LEGACY_STORAGE_KEY = "retail-mvp-state";

type RetailContextValue = {
  state: RetailState;
  hydrated: boolean;
  addCustomer: (input: AddCustomerInput) => void;
  addProduct: (input: AddProductInput) => void;
  adjustStock: (input: AdjustStockInput) => void;
  createBill: (input: CreateBillInput) => {
    billNumber: string;
    total: number;
  };
  recordPayment: (input: RecordPaymentInput) => void;
  updateProfile: (profile: ShopProfile) => void;
  markReminderSent: (reminderId: string) => void;
  resetWorkspace: () => void;
  exportBackup: () => void;
};

const RetailContext = createContext<RetailContextValue | null>(null);

function buildStorageKey(session: AppSession | null) {
  if (!session) {
    return null;
  }

  return `${LEGACY_STORAGE_KEY}:${session.workspaceSlug}:${session.email}`;
}

function parseStoredState(rawValue: string) {
  const parsed = JSON.parse(rawValue) as Partial<RetailState>;
  const emptyState = createEmptyRetailState();

  return {
    ...emptyState,
    ...parsed,
    setupCompleted: parsed.setupCompleted ?? true,
    profile: {
      ...emptyState.profile,
      ...parsed.profile
    },
    products: parsed.products ?? [],
    customers: parsed.customers ?? [],
    bills: parsed.bills ?? [],
    payments: parsed.payments ?? [],
    stockAdjustments: parsed.stockAdjustments ?? [],
    reminders: parsed.reminders ?? []
  } satisfies RetailState;
}

function loadStoredState(storageKey: string | null) {
  if (typeof window === "undefined") {
    return createEmptyRetailState();
  }

  if (!storageKey) {
    return createEmptyRetailState();
  }

  try {
    const rawValue = window.localStorage.getItem(storageKey);
    if (rawValue) {
      return parseStoredState(rawValue);
    }

    const legacyValue = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyValue) {
      window.localStorage.setItem(storageKey, legacyValue);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return parseStoredState(legacyValue);
    }

    return createEmptyRetailState();
  } catch {
    return createEmptyRetailState();
  }
}

function buildBackupFileName(state: RetailState) {
  const baseName = state.profile.shopName || state.profile.invoicePrefix || "shop";

  return `${baseName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "shop"}-backup.txt`;
}

export function RetailDataProvider({
  children,
  session
}: PropsWithChildren<{ session: AppSession | null }>) {
  const storageKey = buildStorageKey(session);
  const [state, setState] = useState<RetailState>(() => createEmptyRetailState());
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    setState(loadStoredState(storageKey));
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!hydrated || !storageKey || typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }, [hydrated, state, storageKey]);

  const value: RetailContextValue = {
    state,
    hydrated,
    addCustomer(input) {
      setState((current) => addCustomerMutation(current, input));
    },
    addProduct(input) {
      setState((current) => addProductMutation(current, input));
    },
    adjustStock(input) {
      setState((current) => adjustStockMutation(current, input));
    },
    createBill(input) {
      const result = createBillMutation(stateRef.current, input);
      setState(result.state);
      return {
        billNumber: result.bill.billNumber,
        total: result.bill.total
      };
    },
    recordPayment(input) {
      setState((current) => recordPaymentMutation(current, input));
    },
    updateProfile(profile) {
      setState((current) => updateProfileMutation(current, profile));
    },
    markReminderSent(reminderId) {
      setState((current) => markReminderSentMutation(current, reminderId));
    },
    resetWorkspace() {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }

      if (typeof window !== "undefined" && storageKey) {
        window.localStorage.removeItem(storageKey);
      }

      setState(createEmptyRetailState());
    },
    exportBackup() {
      const blob = new Blob([buildReadableBackup(stateRef.current)], {
        type: "text/plain;charset=utf-8"
      });
      const objectUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = buildBackupFileName(stateRef.current);
      anchor.click();
      window.URL.revokeObjectURL(objectUrl);
    }
  };

  return <RetailContext.Provider value={value}>{children}</RetailContext.Provider>;
}

export function useRetailData() {
  const context = useContext(RetailContext);

  if (!context) {
    throw new Error("useRetailData must be used within RetailDataProvider.");
  }

  return context;
}
