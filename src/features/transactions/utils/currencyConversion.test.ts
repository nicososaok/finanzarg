import { describe, it, expect } from 'vitest';
import { convertAmount } from './currencyConversion';

describe('convertAmount', () => {
  it('no convierte si la moneda ya es la de destino', () => {
    expect(convertAmount({ amount: 1000, currency: 'ARS' }, 'ARS', 1200)).toBe(1000);
  });

  it('convierte USD a ARS con el tipo de cambio de la transacción', () => {
    expect(convertAmount({ amount: 39, currency: 'USD', exchangeRate: 1000 }, 'ARS', 1200)).toBe(39000);
  });

  it('convierte ARS a USD con el tipo de cambio de la transacción', () => {
    expect(convertAmount({ amount: 120000, currency: 'ARS', exchangeRate: 1200 }, 'USD', 1500)).toBe(100);
  });

  it('usa el tipo de cambio de referencia si el de la transacción falta o es inválido', () => {
    expect(convertAmount({ amount: 10, currency: 'USD' }, 'ARS', 1200)).toBe(12000);
    expect(convertAmount({ amount: 10, currency: 'USD', exchangeRate: 0 }, 'ARS', 1200)).toBe(12000);
    expect(convertAmount({ amount: 10, currency: 'USD', exchangeRate: NaN }, 'ARS', 1200)).toBe(12000);
  });

  it('devuelve 0 si el monto no es un número válido', () => {
    expect(convertAmount({ amount: NaN, currency: 'USD', exchangeRate: 1200 }, 'ARS', 1200)).toBe(0);
  });
});
