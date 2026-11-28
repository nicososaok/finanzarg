import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Wallet, Sun, Moon } from 'lucide-react';
import { useTransactions } from '../features/transactions/hooks/useTransactions';
import { useTransactionFilters } from '../features/transactions/hooks/useTransactionFilters';
import { useAnalyticsData } from '../features/analytics/hooks/useAnalyticsData';
import { Transaction, NewTransaction } from '../features/transactions/types/transaction.types';

import { CategoryDonutChart } from '../features/analytics/components/CategoryDonutChart';
import { CashFlowChart } from '../features/analytics/components/CashFlowChart';
import { TransactionForm } from '../features/transactions/components/TransactionForm';
import { TransactionList } from '../features/transactions/components/TransactionList';
import { BudgetManager } from '../features/budgets/components/BudgetManager';
import { Modal } from '../shared/components/Modal';
import { ToastContainer, ToastMessage, ToastType } from '../shared/components/ToastContainer';
import { exportToCsv, exportToPdf } from '../features/reports/utils/reportExporter';
import { formatCurrency } from '../features/transactions/utils/currencyFormatter';

const BASE_CATEGORIES = [
  'Vivienda',
  'Alimentación',
  'Suscripciones',
  'Ocio',
  'Transporte',
  'Salud',
  'Servicios',
  'Salario',
  'Inversiones',
  'Otros',
];

export const Dashboard: React.FC = () => {
  // Estado para el Modo Oscuro / Claro (Dark mode por defecto con fondo negro)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('finanzarg_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true; // localStorage bloqueado (modo privado, políticas del navegador)
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('finanzarg_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Sin persistencia: el tema sigue funcionando durante la sesión
    }
  }, [darkMode]);

  const {
    transactions,
    metrics,
    displayCurrency,
    setDisplayCurrency,
    globalUsdRate,
    setGlobalUsdRate,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    normalizeAmount,
  } = useTransactions({ defaultUsdRate: 1200 });

  const {
    filters,
    filteredTransactions,
    setSearchQuery,
    setType,
    setCategory,
    resetFilters,
  } = useTransactionFilters(transactions);

  // Calcula dinámicamente todas las categorías (base + personalizadas existentes)
  const allAvailableCategories = useMemo(() => {
    const customFromTransactions = transactions.map((tx) => tx.category);
    const uniqueSet = new Set<string>([...BASE_CATEGORIES, ...customFromTransactions]);
    return Array.from(uniqueSet).sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const { categoryDistribution, monthlyCashFlow } = useAnalyticsData({
    transactions: filteredTransactions,
    normalizeAmount,
  });

  // Estados de UI (Modal y Toasts)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Gestor de Toasts
  const addToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Handlers CRUD con feedback visual
  const handleOpenCreateModal = () => {
    setEditingTransaction(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(undefined);
  };

  const handleFormSubmit = (data: NewTransaction) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, data);
      addToast('Transacción actualizada exitosamente', 'success');
    } else {
      addTransaction(data);
      addToast('Transacción registrada exitosamente', 'success');
    }
    handleCloseModal();
  };

  const confirmDelete = (id: string) => {
    setTransactionToDelete(id);
  };

  const executeDelete = () => {
    if (transactionToDelete) {
      deleteTransaction(transactionToDelete);
      setTransactionToDelete(null);
      addToast('Transacción eliminada', 'info');
    }
  };

  const handleExportCsv = () => {
    exportToCsv(filteredTransactions);
    addToast('Archivo CSV exportado con éxito', 'success');
  };

  const handleExportPdf = () => {
    exportToPdf({ transactions: filteredTransactions, displayCurrency, normalizeAmount });
    addToast('Reporte PDF generado con éxito', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-black dark:text-slate-100 transition-colors duration-200">

      {/* Header Fijo */}
      <header className={`border-b sticky top-0 z-10 backdrop-blur-md ${darkMode ? 'bg-black/90 border-neutral-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="mx-auto max-w-7xl px-6 py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-black dark:bg-white text-white dark:text-black p-2 rounded-xl shadow-md">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">FinanzArg</h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>Control financiero bimonetario (TC Ref: $</span>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={globalUsdRate}
                  onChange={(e) => {
                    const nextRate = parseFloat(e.target.value);
                    if (!Number.isNaN(nextRate) && nextRate > 0) {
                      setGlobalUsdRate(nextRate);
                    }
                  }}
                  aria-label="Tipo de cambio de referencia"
                  className="w-20 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-center font-semibold text-slate-900 focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
                />
                <span>)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Botón de Modo Oscuro / Claro */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg border transition ${darkMode
                ? 'border-neutral-800 bg-neutral-900 text-amber-400 hover:bg-neutral-800'
                : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              title="Cambiar Modo"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Selector de Moneda */}
            <div className="inline-flex rounded-lg bg-slate-200 p-1 dark:bg-slate-800">
              <button
                onClick={() => setDisplayCurrency('ARS')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${displayCurrency === 'ARS'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
                  }`}
              >
                ARS ($)
              </button>
              <button
                onClick={() => setDisplayCurrency('USD')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${displayCurrency === 'USD'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
                  }`}
              >
                USD (US$)
              </button>
            </div>

            <button
              onClick={handleOpenCreateModal}
              className="rounded-lg bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-black px-4 py-2 text-xs font-semibold shadow-sm transition"
            >
              + Nueva Transacción
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl w-full p-6 space-y-6 flex-1">

        {/* Tarjetas KPI */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Balance Neto</p>
            <p className={`mt-2 text-2xl font-bold ${metrics.netBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(metrics.netBalance, displayCurrency)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Ingresos Totales</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(metrics.totalIncome, displayCurrency)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Egresos Totales</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(metrics.totalExpense, displayCurrency)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tasa de Ahorro</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {metrics.savingsRate}%
            </p>
          </div>
        </section>

        {/* Barra de Filtros y Exportación */}
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900/80">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Buscar por descripción..."
              value={filters.searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:text-white"
            />
            <select
              value={filters.type}
              onChange={(e) => setType(e.target.value as any)}
              className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-xs text-slate-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:text-white dark:bg-black"
            >
              <option value="all">Todos los tipos</option>
              <option value="income">Ingresos</option>
              <option value="expense">Egresos</option>
            </select>

            <select
              value={filters.category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-xs text-slate-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:text-white dark:bg-black"
            >
              <option value="all">Todas las categorías</option>
              {allAvailableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Limpiar filtros
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCsv}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              Exportar CSV
            </button>
            <button
              onClick={handleExportPdf}
              className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-neutral-800 dark:hover:bg-neutral-700"
            >
              Descargar PDF Ejecutivo
            </button>
          </div>
        </section>

        {/* Gráficos */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <CategoryDonutChart data={categoryDistribution} displayCurrency={displayCurrency} />
          </div>
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
            <CashFlowChart data={monthlyCashFlow} displayCurrency={displayCurrency} />
          </div>
        </section>


        {/* Tabla de Movimientos */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Movimientos ({filteredTransactions.length})
            </h3>
          </div>
          <TransactionList
            transactions={filteredTransactions}
            displayCurrency={displayCurrency}
            onEdit={handleOpenEditModal}
            onDelete={confirmDelete}
          />
        </section>

        {/* Presupuestos por Categoría */}
        <BudgetManager
          transactions={transactions}
          categories={allAvailableCategories}
          usdRate={globalUsdRate}
        />
      </main>

      {/* Footer Integrado */}
      <footer className={`text-center py-6 border-t text-xs mt-auto ${darkMode ? 'border-neutral-800 text-neutral-500 bg-black' : 'border-slate-200 text-slate-400 bg-white'}`}>
        <p>© {new Date().getFullYear()} FinanzArg. Todos los derechos reservados. nsosadev</p>
      </footer>

      {/* Modal para Crear / Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingTransaction ? 'Editar Transacción' : 'Nueva Transacción'}
      >
        <TransactionForm
          initialData={editingTransaction}
          existingCategories={allAvailableCategories}
          defaultUsdRate={globalUsdRate}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

      {/* Modal de Confirmación de Borrado */}
      <Modal
        isOpen={!!transactionToDelete}
        onClose={() => setTransactionToDelete(null)}
        title="Confirmar eliminación"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            ¿Estás seguro de eliminar esta transacción?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Esta acción no se puede deshacer y recalculará las métricas y gráficos del dashboard.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setTransactionToDelete(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-neutral-700 dark:text-slate-300 dark:hover:bg-neutral-800"
            >
              Cancelar
            </button>
            <button
              onClick={executeDelete}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Sí, eliminar
            </button>
          </div>
        </div>
      </Modal>

      {/* Contenedor de Notificaciones Toast */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

    </div>
  );
};