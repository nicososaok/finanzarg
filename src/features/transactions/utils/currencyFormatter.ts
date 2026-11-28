import { Currency } from '../types/transaction.types';

export const roundAmount = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

export const formatCurrency = (amount: number, currency: Currency): string => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};