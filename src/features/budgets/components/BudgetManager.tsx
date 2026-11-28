import React, { useState, useEffect } from 'react';
import { Target } from 'lucide-react';

interface BudgetLimit {
  category: string;
  limit: number;
}

interface BudgetManagerProps {
  transactions: { type: string; category: string; amount: number; }[];
  categories: string[];
}

export const BudgetManager: React.FC<BudgetManagerProps> = ({ transactions, categories }) => {
  const [budgets, setBudgets] = useState<BudgetLimit[]>(() => {
    const saved = localStorage.getItem('finanzarg_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedCategory, setSelectedCategory] = useState(categories[0] || '');
  const [limitInput, setLimitInput] = useState('');

  useEffect(() => {
    localStorage.setItem('finanzarg_budgets', JSON.stringify(budgets));
  }, [budgets]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(limitInput);
    if (!selectedCategory || isNaN(limitNum) || limitNum <= 0) return;

    setBudgets((prev) => {
      const existingIndex = prev.findIndex((b) => b.category === selectedCategory);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex].limit = limitNum;
        return updated;
      }
      return [...prev, { category: selectedCategory, limit: limitNum }];
    });

    setLimitInput('');
  };

  const expenseMap = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center gap-2 mb-6">
        <Target className="w-5 h-5 text-slate-900 dark:text-white" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Presupuestos por Categoría</h2>
      </div>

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
          placeholder="Límite máximo ($)"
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