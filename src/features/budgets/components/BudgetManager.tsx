import React, { useState, useEffect, useMemo } from 'react';
import { Target } from 'lucide-react';
import { Transaction } from '../../transactions/types/transaction.types';
import { todayISO } from '../../transactions/utils/dateFormatter';
import {
  BudgetLimit,
  calculateMonthlySpendingARS,
  parseStoredBudgets,
} from '../utils/budgetSpending';

const BUDGETS_STORAGE_KEY = 'finanzarg_budgets';

interface BudgetManagerProps {
  transactions: Transaction[];
  categories: string[];
  /** Tipo de cambio de referencia (ARS por 1 USD), para gastos sin TC propio */
  usdRate: number;
}

export const BudgetManager: React.FC<BudgetManagerProps> = ({ transactions, categories, usdRate }) => {
  const [budgets, setBudgets] = useState<BudgetLimit[]>(() => {
    try {
      return parseStoredBudgets(localStorage.getItem(BUDGETS_STORAGE_KEY));
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState(categories[0] || '');
  const [limitInput, setLimitInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
    } catch (error) {
      console.error('Error guardando presupuestos en localStorage:', error);
    }
  }, [budgets]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(limitInput);
    if (!selectedCategory || isNaN(limitNum) || limitNum <= 0) return;

    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === selectedCategory);
      if (exists) {
        return prev.map((b) => (b.category === selectedCategory ? { ...b, limit: limitNum } : b));
      }
      return [...prev, { category: selectedCategory, limit: limitNum }];
    });

    setLimitInput('');
  };

  // Gasto del mes en curso, siempre en ARS (los gastos en USD se convierten con su TC)
  const monthKey = todayISO().slice(0, 7);
  const expenseMap = useMemo(
    () => calculateMonthlySpendingARS(transactions, monthKey, usdRate),
    [transactions, monthKey, usdRate]
  );

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center gap-2 mb-1">
        <Target className="w-5 h-5 text-slate-900 dark:text-white" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Presupuestos por Categoría</h2>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
        Límites mensuales en pesos. Se compara con el gasto del mes en curso; los gastos en USD se convierten con su tipo de cambio.
      </p>

      <form onSubmit={handleSaveBudget} className="flex flex-col sm:flex-row gap-3 mb-6">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="p-2.5 rounded-xl border text-sm flex-1 bg-slate-50 border-slate-200 text-slate-800 dark:bg-black dark:border-neutral-800 dark:text-slate-100"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Límite mensual (ARS $)"
          value={limitInput}
          onChange={(e) => setLimitInput(e.target.value)}
          min="1"
          className="p-2.5 rounded-xl border text-sm flex-1 bg-slate-50 border-slate-200 text-slate-800 dark:bg-black dark:border-neutral-800 dark:text-slate-100 placeholder-slate-400"
        />

        <button type="submit" className="px-4 py-2.5 bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-black rounded-xl text-sm font-semibold transition shadow-sm">
          Definir
        </button>
      </form>

      <div className="space-y-4">
        {budgets.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-2">No hay presupuestos definidos todavía.</p>
        ) : (
          budgets.map((b) => {
            const spent = expenseMap[b.category] || 0;
            const progress = Math.min(Math.round((spent / b.limit) * 100), 100);
            const isExceeded = spent > b.limit;

            return (
              <div key={b.category} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 dark:border-neutral-800 dark:bg-black">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sm text-slate-900 dark:text-slate-100">{b.category}</span>
                  <span className="text-xs text-slate-400">${spent.toLocaleString('es-AR')} / ${b.limit.toLocaleString('es-AR')} ({progress}%)</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 dark:bg-neutral-900">
                  <div
                    className={`h-2.5 rounded-full ${isExceeded ? 'bg-rose-500' : progress > 80 ? 'bg-amber-500' : 'bg-black dark:bg-white'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                {isExceeded && (
                  <span className="text-xs text-rose-500 font-medium mt-1 inline-block">¡Has superado el presupuesto de esta categoría!</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};