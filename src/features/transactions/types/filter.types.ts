import { Currency, PaymentMethod, TransactionCategory, TransactionType } from './transaction.types';

export interface DateRange {
  startDate: string | null; // YYYY-MM-DD
  endDate: string | null;   // YYYY-MM-DD
}

export interface TransactionFilters {
  searchQuery: string;
  type: TransactionType | 'all';
  category: TransactionCategory | 'all';
  paymentMethod: PaymentMethod | 'all';
  currency: Currency | 'all';
  dateRange: DateRange;
  selectedTags: string[];
}