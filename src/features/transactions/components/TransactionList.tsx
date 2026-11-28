import React from 'react';
import { Transaction, Currency } from '../types/transaction.types';
import { formatCurrency } from '../utils/currencyFormatter';

interface TransactionListProps {
  transactions: Transaction[];
  displayCurrency: Currency;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  debit_card: 'Débito',
  credit_card: 'Crédito',
  cash: 'Efectivo',
  bank_transfer: 'Transferencia',
  mercadopago: 'MercadoPago',
};

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  displayCurrency,
  onEdit,
  onDelete,
}) => {
  if (transactions.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-400 shadow-sm dark:border-neutral-800 dark:bg-black">
        <p className="text-sm">No se encontraron transacciones con los filtros actuales.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-black">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Fecha</th>
              <th className="px-4 py-3 font-semibold">Descripción</th>
              <th className="px-4 py-3 font-semibold">Categoría</th>
              <th className="px-4 py-3 font-semibold">Método</th>
              <th className="px-4 py-3 font-semibold">Monto</th>
              <th className="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-neutral-800">
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <tr key={tx.id} className="transition hover:bg-slate-50/50 dark:hover:bg-neutral-900/50">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {tx.date}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 dark:text-white">{tx.description}</div>
                    {tx.tags.length > 0 && (
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {tx.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-neutral-900 dark:border-neutral-800 dark:text-slate-400"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:bg-neutral-900 dark:border-neutral-800 dark:text-slate-300">
                      {tx.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                    {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">
                    <span className={isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}>
                      {isIncome ? '+' : '-'}{formatCurrency(tx.amount, tx.currency)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(tx)}
                        className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-neutral-900 dark:hover:text-white transition"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => onDelete(tx.id)}
                        className="rounded px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-neutral-900 dark:hover:text-rose-300 transition"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};