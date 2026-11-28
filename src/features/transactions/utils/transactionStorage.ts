import type { Transaction } from '../types/transaction.types';

export const isTransaction = (value: unknown): value is Transaction => {
  if (typeof value !== 'object' || value === null) return false;
  const tx = value as Record<string, unknown>;

  return (
    typeof tx.id === 'string' &&
    typeof tx.description === 'string' &&
    typeof tx.amount === 'number' &&
    Number.isFinite(tx.amount) &&
    (tx.currency === 'ARS' || tx.currency === 'USD') &&
    typeof tx.category === 'string' &&
    typeof tx.paymentMethod === 'string' &&
    Array.isArray(tx.tags) &&
    tx.tags.every((tag) => typeof tag === 'string') &&
    typeof tx.date === 'string' &&
    (tx.type === 'income' || tx.type === 'expense')
  );
};

/**
 * Interpreta lo guardado en localStorage.
 * - Nada guardado (null): primera visita, devuelve `fallback` (datos de ejemplo).
 * - Lista guardada, aunque esté vacía: se respeta tal cual (borrar todo es válido).
 * - JSON corrupto o que no es una lista: devuelve `fallback`.
 * - Elementos con forma inválida se descartan para no romper cálculos ni gráficos.
 */
export const parseStoredTransactions = (
  raw: string | null,
  fallback: Transaction[]
): Transaction[] => {
  if (raw === null) return fallback;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    return parsed.filter(isTransaction);
  } catch {
    return fallback;
  }
};
