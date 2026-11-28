import type { Currency, Transaction } from '../types/transaction.types';
import { roundAmount } from './currencyFormatter';

const isValidRate = (rate: unknown): rate is number =>
  typeof rate === 'number' && Number.isFinite(rate) && rate > 0;

/**
 * Convierte el monto de una transacción a la moneda `target`.
 * Usa el tipo de cambio guardado en la propia transacción y, si no es válido,
 * el de referencia (`fallbackRate`, expresado como ARS por 1 USD).
 */
export const convertAmount = (
  tx: Pick<Transaction, 'amount' | 'currency' | 'exchangeRate'>,
  target: Currency,
  fallbackRate: number
): number => {
  const base = Number(tx.amount);
  if (!Number.isFinite(base)) return 0;
  if (tx.currency === target) return roundAmount(base);

  const rate = isValidRate(tx.exchangeRate) ? tx.exchangeRate : fallbackRate;

  // USD -> ARS multiplica; ARS -> USD divide
  return target === 'ARS' ? roundAmount(base * rate) : roundAmount(base / rate);
};
