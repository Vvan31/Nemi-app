import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  FinanceCategory,
  SavingsAccount,
  Transaction,
  TransactionType,
} from "../types/finance";
import { getTodayKey } from "./useNemiStore";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface FinanceState {
  categories: FinanceCategory[];
  accounts: SavingsAccount[];
  transactions: Transaction[];

  // Categorías
  addCategory: (name: string, type: TransactionType) => void;
  toggleCategoryActive: (id: string) => void;
  deleteCategory: (id: string) => void;

  // Cuentas de ahorro (Nu, Cetes, GBM...)
  addAccount: (account: Omit<SavingsAccount, "id">) => void;
  updateAccount: (
    id: string,
    data: Partial<Omit<SavingsAccount, "id">>,
  ) => void;
  deleteAccount: (id: string) => void;

  // Movimientos (gastos, ingresos, ahorros)
  addTransaction: (
    tx: Omit<Transaction, "id" | "date"> & { date?: string },
  ) => void;
  updateTransaction: (
    id: string,
    patch: Partial<
      Pick<
        Transaction,
        "title" | "amount" | "type" | "categoryId" | "accountId" | "date"
      >
    >,
  ) => void;
  deleteTransaction: (id: string) => void;

  // Cálculos
  getMonthlySummary: (monthPrefix?: string) => {
    income: number;
    expenses: number;
    savings: number;
    balance: number;
  };
  getEstimatedMonthlyYield: () => number;
  getTotalSavingsBalance: () => number;
}

const defaultCategories: FinanceCategory[] = [
  { id: "cat-comida", name: "Comida / Café", type: "expense", active: true },
  { id: "cat-carro", name: "Carro", type: "expense", active: true },
  { id: "cat-celular", name: "Celular", type: "expense", active: true },
  { id: "cat-renta", name: "Renta", type: "expense", active: false }, // apagada por ahora
  { id: "cat-sueldo", name: "Sueldo", type: "income", active: true },
  { id: "cat-extra", name: "Ingreso extra", type: "income", active: true },
  {
    id: "cat-ahorro",
    name: "Ahorro / Inversión",
    type: "saving",
    active: true,
  },
];

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      categories: defaultCategories,
      accounts: [],
      transactions: [],

      // --- CATEGORÍAS ---
      addCategory: (name, type) =>
        set((state) => ({
          categories: [
            ...state.categories,
            { id: makeId(), name: name.trim(), type, active: true },
          ],
        })),
      toggleCategoryActive: (id) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, active: !c.active } : c,
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      // --- CUENTAS DE AHORRO ---
      addAccount: (account) =>
        set((state) => ({
          accounts: [...state.accounts, { ...account, id: makeId() }],
        })),
      updateAccount: (id, data) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === id ? { ...a, ...data } : a,
          ),
        })),
      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((a) => a.id !== id),
        })),

      // --- MOVIMIENTOS ---
      addTransaction: (tx) =>
        set((state) => {
          const newTx: Transaction = {
            ...tx,
            id: makeId(),
            date: tx.date || getTodayKey(),
          };

          const updatedAccounts =
            tx.type === "saving" && tx.accountId
              ? state.accounts.map((a) =>
                  a.id === tx.accountId
                    ? { ...a, balance: a.balance + tx.amount }
                    : a,
                )
              : state.accounts;

          return {
            transactions: [newTx, ...state.transactions],
            accounts: updatedAccounts,
          };
        }),

      updateTransaction: (id, patch) =>
        set((state) => {
          const prev = state.transactions.find((t) => t.id === id);
          if (!prev) return state;

          const next: Transaction = { ...prev, ...patch };

          // 1) Revertir el efecto del movimiento anterior en cuentas
          let updatedAccounts =
            prev.type === "saving" && prev.accountId
              ? state.accounts.map((a) =>
                  a.id === prev.accountId
                    ? { ...a, balance: Math.max(0, a.balance - prev.amount) }
                    : a,
                )
              : state.accounts;

          // 2) Aplicar el efecto del movimiento actualizado en cuentas
          if (next.type === "saving" && next.accountId) {
            updatedAccounts = updatedAccounts.map((a) =>
              a.id === next.accountId
                ? { ...a, balance: a.balance + next.amount }
                : a,
            );
          }

          return {
            transactions: state.transactions.map((t) =>
              t.id === id ? next : t,
            ),
            accounts: updatedAccounts,
          };
        }),

      deleteTransaction: (id) =>
        set((state) => {
          const target = state.transactions.find((t) => t.id === id);
          const updatedAccounts =
            target && target.type === "saving" && target.accountId
              ? state.accounts.map((a) =>
                  a.id === target.accountId
                    ? { ...a, balance: Math.max(0, a.balance - target.amount) }
                    : a,
                )
              : state.accounts;

          return {
            transactions: state.transactions.filter((t) => t.id !== id),
            accounts: updatedAccounts,
          };
        }),

      // --- CÁLCULOS ---
      getMonthlySummary: (monthPrefix) => {
        const prefix = monthPrefix || getTodayKey().slice(0, 7); // 'YYYY-MM'
        const monthTxs = get().transactions.filter((t) =>
          t.date.startsWith(prefix),
        );
        const income = monthTxs
          .filter((t) => t.type === "income")
          .reduce((acc, t) => acc + t.amount, 0);
        const expenses = monthTxs
          .filter((t) => t.type === "expense")
          .reduce((acc, t) => acc + t.amount, 0);
        const savings = monthTxs
          .filter((t) => t.type === "saving")
          .reduce((acc, t) => acc + t.amount, 0);
        return {
          income,
          expenses,
          savings,
          balance: income - expenses - savings,
        };
      },

      getEstimatedMonthlyYield: () => {
        return get().accounts.reduce((acc, a) => {
          // Si tiene tope (ej. $25,000 en Nu), calcula el 15% solo hasta ese tope
          const earningBase = a.capAmount
            ? Math.min(a.balance, a.capAmount)
            : a.balance;
          const monthly = (earningBase * (a.annualRatePct / 100)) / 12;
          return acc + monthly;
        }, 0);
      },

      getTotalSavingsBalance: () => {
        return get().accounts.reduce((acc, a) => acc + a.balance, 0);
      },
    }),
    {
      name: "nemi-finance-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);