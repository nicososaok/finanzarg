import { describe, it, expect } from 'vitest';
import { parseStoredTransactions } from './transactionStorage';
import type { Transaction } from '../types/transaction.types';

const SEED: Transaction[] = [
  {
    id: 'seed-1',
    description: 'Ejemplo',
    amount: 100,
    currency: 'ARS',
    category: 'Otros',
    paymentMethod: 'cash',
    tags: [],
    date: '2026-11-01',
    type: 'expense',
  },
];

describe('parseStoredTransactions', () => {
  it('devuelve los datos de ejemplo en la primera visita (nada guardado)', () => {
    expect(parseStoredTransactions(null, SEED)).toEqual(SEED);
  });

  it('respeta una lista vacía guardada (el usuario borró todo)', () => {
    expect(parseStoredTransactions('[]', SEED)).toEqual([]);
  });

  it('devuelve los datos de ejemplo si el JSON está corrupto', () => {
    expect(parseStoredTransactions('{no es json', SEED)).toEqual(SEED);
  });

  it('devuelve los datos de ejemplo si lo guardado no es una lista', () => {
    expect(parseStoredTransactions('{"a":1}', SEED)).toEqual(SEED);
  });

  it('conserva las transacciones válidas y descarta las inválidas', () => {
    const valid = { ...SEED[0], id: 'tx-ok' };
    const raw = JSON.stringify([valid, { id: 'roto' }, null, { ...SEED[0], amount: 'mucho' }]);
    expect(parseStoredTransactions(raw, SEED)).toEqual([valid]);
  });
});
