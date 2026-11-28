import { describe, it, expect } from 'vitest';
import { calculateMonthlySpendingARS, parseStoredBudgets } from './budgetSpending';
import type { Transaction } from '../../transactions/types/transaction.types';

const tx = (overrides: Partial<Transaction>): Transaction => ({
  id: 'x',
  description: 'test',
  amount: 0,
  currency: 'ARS',
  category: 'Suscripciones',
  paymentMethod: 'cash',
  tags: [],
  date: '2026-11-10',
  type: 'expense',
  ...overrides,
});

describe('calculateMonthlySpendingARS', () => {
  it('convierte los gastos en USD a pesos antes de sumar', () => {
    const result = calculateMonthlySpendingARS(
      [
        tx({ amount: 39, currency: 'USD', exchangeRate: 1200 }),
        tx({ amount: 50000, currency: 'ARS' }),
      ],
      '2026-11',
      1200
    );
    expect(result['Suscripciones']).toBe(96800);
  });

  it('solo cuenta el mes pedido', () => {
    const result = calculateMonthlySpendingARS(
      [tx({ amount: 100, date: '2026-10-31' }), tx({ amount: 200, date: '2026-11-01' })],
      '2026-11',
      1200
    );
    expect(result['Suscripciones']).toBe(200);
  });

  it('ignora los ingresos', () => {
    const result = calculateMonthlySpendingARS([tx({ amount: 999, type: 'income' })], '2026-11', 1200);
    expect(result).toEqual({});
  });
});

describe('parseStoredBudgets', () => {
  it('devuelve lista vacía si no hay nada guardado o el JSON está corrupto', () => {
    expect(parseStoredBudgets(null)).toEqual([]);
    expect(parseStoredBudgets('{roto')).toEqual([]);
    expect(parseStoredBudgets('{"a":1}')).toEqual([]);
  });

  it('descarta presupuestos inválidos y conserva los válidos', () => {
    const raw = JSON.stringify([
      { category: 'Ocio', limit: 50000 },
      { category: 'Salud', limit: 0 },
      { category: 7, limit: 10 },
    ]);
    expect(parseStoredBudgets(raw)).toEqual([{ category: 'Ocio', limit: 50000 }]);
  });
});
