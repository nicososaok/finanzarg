import type { Transaction } from '../../transactions/types/transaction.types';
import { convertAmount } from '../../transactions/utils/currencyConversion';
import { roundAmount } from '../../transactions/utils/currencyFormatter';

export interface BudgetLimit {
  category: string;
  limit: number; // en ARS, por mes
}

/**
 * Gasto por categoría de un mes (`monthKey` = "YYYY-MM"), siempre en ARS.
 * Los gastos en USD se convierten con el tipo de cambio de cada transacción.
 */
export const calculateMonthlySpendingARS = (
  transactions: Transaction[],
  monthKey: string,
  fallbackRate: number
): Record<string, number> => {
  const spending: Record<string, number> = {};

  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.date.startsWith(monthKey)) continue;
    const converted = convertAmount(tx, 'ARS', fallbackRate);
    spending[tx.category] = roundAmount((spending[tx.category] ?? 0) + converted);
  }

  return spending;
};

/** Lee los presupuestos guardados sin romper la app si el dato está corrupto. */
export const parseStoredBudgets = (raw: string | null): BudgetLimit[] => {
  if (raw === null) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is BudgetLimit =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as BudgetLimit).category === 'string' &&
        typeof (item as BudgetLimit).limit === 'number' &&
        Number.isFinite((item as BudgetLimit).limit) &&
        (item as BudgetLimit).limit > 0
    );
  } catch {
    return [];
  }
};
