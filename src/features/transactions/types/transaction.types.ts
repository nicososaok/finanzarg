export type Currency = 'ARS' | 'USD';

export type TransactionType = 'income' | 'expense';

export type PaymentMethod =
  | 'debit_card'
  | 'credit_card'
  | 'cash'
  | 'bank_transfer'
  | 'mercadopago';

export type DefaultCategory =
  | 'Vivienda'
  | 'Alimentación'
  | 'Suscripciones'
  | 'Ocio'
  | 'Transporte'
  | 'Salud'
  | 'Servicios'
  | 'Salario'
  | 'Inversiones'
  | 'Otros';

// Permite las categorías predeterminadas o cualquier string personalizado creado por el usuario
export type TransactionCategory = DefaultCategory | (string & {});

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  currency: Currency;
  exchangeRate?: number; // Cotización ARS/USD al momento del registro
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  tags: string[];
  date: string; // Formato ISO: YYYY-MM-DD
  type: TransactionType;
}

export type NewTransaction = Omit<Transaction, 'id'>;

export interface FinancialMetrics {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRate: number; // Porcentaje (0 a 100)
  dailyAverageExpense: number;
}