export type TransactionType = "income" | "expense" | "saving";

export interface FinanceCategory {
  id: string;
  name: string;
  type: TransactionType;
  active: boolean; // para ocultar/mostrar (ej. Renta apagada por ahora)
}

export interface SavingsAccount {
  id: string;
  name: string; // ej. 'Nu Cajita', 'Cetesdirecto', 'GBM'
  balance: number; // saldo actual en MXN
  annualRatePct: number; // ej. 15 para 15% anual
  capAmount?: number; // opcional: tope que da esa tasa (ej. 25000 en Nu)
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  accountId?: string; // <-- Cuenta de ahorro/inversión destino
  date: string;
}
