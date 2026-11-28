import { describe, it, expect } from 'vitest';
import { todayISO, formatDateDDMMYY } from './dateFormatter';

describe('todayISO', () => {
  it('usa la fecha local, no la de UTC (22:30 en Argentina sigue siendo el mismo día)', () => {
    // Constructor con componentes locales: es la misma hora local en cualquier zona horaria
    const lateNight = new Date(2026, 10, 28, 22, 30);
    expect(todayISO(lateNight)).toBe('2026-11-28');
  });

  it('rellena mes y día con ceros', () => {
    expect(todayISO(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05');
  });
});

describe('formatDateDDMMYY', () => {
  it('formatea YYYY-MM-DD como dd/mm/yy', () => {
    expect(formatDateDDMMYY('2026-11-08')).toBe('08/11/26');
  });
});
