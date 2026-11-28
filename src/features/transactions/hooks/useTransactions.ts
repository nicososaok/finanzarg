import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Transaction,
  NewTransaction,
  Currency,
  FinancialMetrics,
} from '../types/transaction.types';
import { roundAmount } from '../utils/currencyFormatter';
import { convertAmount } from '../utils/currencyConversion';
import { parseStoredTransactions } from '../utils/transactionStorage';
import { SEED_TRANSACTIONS } from '../data/seedTransactions';

const STORAGE_KEY = 'finanzarg_transactions_v1';

interface UseTransactionsProps {
  defaultUsdRate?: number; // Ej: 1200 (1 USD = 1200 ARS)
}

export const useTransactions = ({ defaultUsdRate = 1200 }: UseTransactionsProps = {}) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      // Una lista vacía guardada se respeta: solo la primera visita carga los datos de ejemplo
      return parseStoredTransactions(localStorage.getItem(STORAGE_KEY), SEED_TRANSACTIONS);
    } catch (error) {
      console.error('Error leyendo transacciones de localStorage:', error);
      return SEED_TRANSACTIONS;
    }
  });

  const [displayCurrency, setDisplayCurrency] = useState<Currency>('ARS');
  const [globalUsdRate, setGlobalUsdRate] = useState<number>(defaultUsdRate);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (error) {
      console.error('Error guardando transacciones en localStorage:', error);
    }
  }, [transactions]);

  const addTransaction = useCallback(
    (newTx: NewTransaction) => {
      const parsedAmount = Number(newTx.amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return;

      const parsedRate = Number(newTx.exchangeRate);
      const validRate =
        Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : globalUsdRate;

      const transaction: Transaction = {
        ...newTx,
        id: crypto.randomUUID(),
        amount: roundAmount(parsedAmount),
        exchangeRate: validRate,
      };

      setTransactions((prev) => [transaction, ...prev]);
    },
    [globalUsdRate]
  );

  const updateTransaction = useCallback((id: string, updatedFields: Partial<NewTransaction>) => {
    setTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== id) return tx;

        const nextAmount =
          updatedFields.amount !== undefined
            ? roundAmount(Number(updatedFields.amount))
            : tx.amount;

        return {
          ...tx,
          ...updatedFields,
          amount: Number.isFinite(nextAmount) && nextAmount > 0 ? nextAmount : tx.amount,
        };
      })
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const resetToSeedData = useCallback(() => {
    setTransactions(SEED_TRANSACTIONS);
  }, []);

  const normalizeAmount = useCallback(
    (tx: Transaction): number => convertAmount(tx, displayCurrency, globalUsdRate),
    [displayCurrency, globalUsdRate]
  );

  const metrics: FinancialMetrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    const uniqueExpenseDays = new Set<string>();

    transactions.forEach((tx) => {
      const normalized = normalizeAmount(tx);
      if (tx.type === 'income') {
        totalIncome += normalized;
      } else {
        totalExpense += normalized;
        if (tx.date) {
          uniqueExpenseDays.add(tx.date);
        }
      }
    });

    totalIncome = roundAmount(totalIncome);
    totalExpense = roundAmount(totalExpense);
    const netBalance = roundAmount(totalIncome - totalExpense);

    const savingsRate =
      totalIncome > 0
        ? roundAmount(Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100))
        : 0;

    const daysCount = uniqueExpenseDays.size || 1;
    const dailyAverageExpense = roundAmount(totalExpense / daysCount);

    return {
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      dailyAverageExpense,
    };
  }, [transactions, normalizeAmount]);

  return {
    transactions,
    metrics,
    displayCurrency,
    setDisplayCurrency,
    globalUsdRate,
    setGlobalUsdRate,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    resetToSeedData,
    normalizeAmount,
  };
};