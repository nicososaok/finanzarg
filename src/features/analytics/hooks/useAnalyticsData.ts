import { useMemo } from 'react';
import { Transaction, TransactionCategory } from '../../transactions/types/transaction.types';
import { roundAmount } from '../../transactions/utils/currencyFormatter';

export interface CategoryData {
  category: TransactionCategory;
  amount: number;
  percentage: number;
}

export interface MonthlyCashFlowData {
  month: string; // Ej: "2026-11"
  label: string; // Ej: "Nov 26"
  income: number;
  expense: number;
  balance: number;
}

interface UseAnalyticsDataProps {
  transactions: Transaction[];
  normalizeAmount: (tx: Transaction) => number;
}

export const useAnalyticsData = ({ transactions, normalizeAmount }: UseAnalyticsDataProps) => {
  // 1. Distribución de Gastos por Categoría (para Donut Chart)
  const categoryDistribution: CategoryData[] = useMemo(() => {
    const expenses = transactions.filter((tx) => tx.type === 'expense');
    const totalExpense = expenses.reduce((acc, tx) => acc + normalizeAmount(tx), 0);

    if (totalExpense === 0) return [];

    const grouped = expenses.reduce<Record<string, number>>((acc, tx) => {
      const amount = normalizeAmount(tx);
      acc[tx.category] = (acc[tx.category] || 0) + amount;
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([category, amount]) => ({
        category: category as TransactionCategory,
        amount: roundAmount(amount),
        percentage: roundAmount((amount / totalExpense) * 100),
      }))
      .sort((a, b) => b.amount - a.amount); // Ordenar de mayor a menor gasto
  }, [transactions, normalizeAmount]);

  // 2. Evolución Mensual de Ingresos vs. Egresos (para Area Chart)
  const monthlyCashFlow: MonthlyCashFlowData[] = useMemo(() => {
    const groupedByMonth = transactions.reduce<
      Record<string, { income: number; expense: number; }>
    >((acc, tx) => {
      const monthKey = tx.date.slice(0, 7); // Extrae "YYYY-MM"
      if (!acc[monthKey]) {
        acc[monthKey] = { income: 0, expense: 0 };
      }

      const amount = normalizeAmount(tx);
      if (tx.type === 'income') {
        acc[monthKey].income += amount;
      } else {
        acc[monthKey].expense += amount;
      }
      return acc;
    }, {});

    const monthFormatter = new Intl.DateTimeFormat('es-AR', {
      month: 'short',
      year: '2-digit',
    });

    return Object.entries(groupedByMonth)
      .sort(([monthA], [monthB]) => monthA.localeCompare(monthB)) // Orden cronológico
      .map(([monthKey, totals]) => {
        const [year, month] = monthKey.split('-');
        const dateObj = new Date(Number(year), Number(month) - 1, 1);
        const income = roundAmount(totals.income);
        const expense = roundAmount(totals.expense);

        return {
          month: monthKey,
          label: monthFormatter.format(dateObj),
          income,
          expense,
          balance: roundAmount(income - expense),
        };
      });
  }, [transactions, normalizeAmount]);

  return {
    categoryDistribution,
    monthlyCashFlow,
  };
};