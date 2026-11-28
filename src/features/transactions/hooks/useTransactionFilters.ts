import { useState, useMemo, useCallback } from 'react';
import { Transaction } from '../types/transaction.types';
import { TransactionFilters, DateRange } from '../types/filter.types';

const initialFilters: TransactionFilters = {
  searchQuery: '',
  type: 'all',
  category: 'all',
  paymentMethod: 'all',
  currency: 'all',
  dateRange: { startDate: null, endDate: null },
  selectedTags: [],
};

export const useTransactionFilters = (transactions: Transaction[]) => {
  const [filters, setFilters] = useState<TransactionFilters>(initialFilters);

  // Actualizadores parciales para cada filtro
  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  }, []);

  const setType = useCallback((type: TransactionFilters['type']) => {
    setFilters((prev) => ({ ...prev, type }));
  }, []);

  const setCategory = useCallback((category: TransactionFilters['category']) => {
    setFilters((prev) => ({ ...prev, category }));
  }, []);

  const setPaymentMethod = useCallback((paymentMethod: TransactionFilters['paymentMethod']) => {
    setFilters((prev) => ({ ...prev, paymentMethod }));
  }, []);

  const setCurrency = useCallback((currency: TransactionFilters['currency']) => {
    setFilters((prev) => ({ ...prev, currency }));
  }, []);

  const setDateRange = useCallback((dateRange: DateRange) => {
    setFilters((prev) => ({ ...prev, dateRange }));
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setFilters((prev) => {
      const exists = prev.selectedTags.includes(tag);
      return {
        ...prev,
        selectedTags: exists
          ? prev.selectedTags.filter((t) => t !== tag)
          : [...prev.selectedTags, tag],
      };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  // Filtrado optimizado de transacciones
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // 1. Búsqueda por texto (descripción)
      if (
        filters.searchQuery.trim() !== '' &&
        !tx.description.toLowerCase().includes(filters.searchQuery.toLowerCase().trim())
      ) {
        return false;
      }

      // 2. Filtro por tipo (income / expense)
      if (filters.type !== 'all' && tx.type !== filters.type) {
        return false;
      }

      // 3. Filtro por categoría
      if (filters.category !== 'all' && tx.category !== filters.category) {
        return false;
      }

      // 4. Filtro por método de pago
      if (filters.paymentMethod !== 'all' && tx.paymentMethod !== filters.paymentMethod) {
        return false;
      }

      // 5. Filtro por moneda de origen
      if (filters.currency !== 'all' && tx.currency !== filters.currency) {
        return false;
      }

      // 6. Filtro por rango de fechas (YYYY-MM-DD)
      if (filters.dateRange.startDate && tx.date < filters.dateRange.startDate) {
        return false;
      }
      if (filters.dateRange.endDate && tx.date > filters.dateRange.endDate) {
        return false;
      }

      // 7. Filtro por etiquetas (debe incluir todas las seleccionadas)
      if (
        filters.selectedTags.length > 0 &&
        !filters.selectedTags.every((tag) => tx.tags.includes(tag))
      ) {
        return false;
      }

      return true;
    });
  }, [transactions, filters]);

  return {
    filters,
    filteredTransactions,
    setSearchQuery,
    setType,
    setCategory,
    setPaymentMethod,
    setCurrency,
    setDateRange,
    toggleTag,
    resetFilters,
  };
};