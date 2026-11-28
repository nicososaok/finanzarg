import React, { useState } from 'react';
import { Transaction, NewTransaction, TransactionType, TransactionCategory, PaymentMethod, Currency } from '../types';
import { todayISO } from '../utils/dateFormatter';

interface TransactionFormProps {
  initialData?: Transaction;
  existingCategories?: string[];
  onSubmit: (data: NewTransaction) => void;
  onCancel?: () => void;
  defaultUsdRate?: number;
}

const DEFAULT_CATEGORIES = [
  'Vivienda', 'Alimentación', 'Suscripciones', 'Ocio', 'Transporte',
  'Salud', 'Servicios', 'Salario', 'Inversiones', 'Otros'
];

export const TransactionForm: React.FC<TransactionFormProps> = ({
  initialData,
  existingCategories = DEFAULT_CATEGORIES,
  onSubmit,
  onCancel,
  defaultUsdRate = 1200,
}) => {
  const [type, setType] = useState<TransactionType>(initialData?.type || 'expense');
  const [description, setDescription] = useState(initialData?.description || '');
  const [amount, setAmount] = useState(initialData?.amount ? initialData.amount.toString() : '');
  const [currency, setCurrency] = useState<Currency>(initialData?.currency || 'ARS');
  const [exchangeRate, setExchangeRate] = useState((initialData?.exchangeRate || defaultUsdRate).toString());

  const [availableCategories, setAvailableCategories] = useState<string[]>(() => {
    if (initialData?.category && !existingCategories.includes(initialData.category)) {
      return [...existingCategories, initialData.category];
    }
    return existingCategories;
  });

  const [category, setCategory] = useState<TransactionCategory>(initialData?.category || 'Alimentación');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initialData?.paymentMethod || 'debit_card');
  const [date, setDate] = useState(initialData?.date || todayISO());
  const [tagsInput, setTagsInput] = useState(initialData?.tags ? initialData.tags.join(', ') : '');

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__NEW__') {
      setIsCreatingCategory(true);
      setCustomCategoryInput('');
    } else {
      setCategory(val);
      setIsCreatingCategory(false);
    }
  };

  const handleSaveCustomCategory = () => {
    const trimmed = customCategoryInput.trim();
    if (!trimmed) return;
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    if (!availableCategories.includes(formatted)) {
      setAvailableCategories(prev => [...prev, formatted]);
    }
    setCategory(formatted);
    setIsCreatingCategory(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || Number(amount) <= 0) return;

    onSubmit({
      description: description.trim(),
      amount: Number(amount),
      currency,
      exchangeRate: Number(exchangeRate) || defaultUsdRate,
      category,
      paymentMethod,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      date,
      type,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-neutral-800 dark:bg-black dark:text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-neutral-800">
        <h3 className="text-base font-semibold">{initialData ? 'Editar Transacción' : 'Nueva Transacción'}</h3>
        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-neutral-900">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${type === 'expense' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Egreso
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${type === 'income' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Ingreso
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Descripción</label>
          <input
            type="text"
            required
            placeholder="Ej: Sueldo, Supermercado..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Monto</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
            />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
            >
              <option value="ARS">ARS</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Tipo de Cambio (TC)</label>
          <input
            type="number"
            step="0.01"
            value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Categoría</label>
          {!isCreatingCategory ? (
            <select
              value={category}
              onChange={handleCategoryChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="__NEW__" className="font-semibold text-emerald-600 dark:text-emerald-400">+ Agregar nueva categoría...</option>
            </select>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nombre de categoría..."
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                className="w-full rounded-xl border border-slate-900 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none dark:border-white dark:bg-neutral-950 dark:text-white"
                autoFocus
              />
              <button type="button" onClick={handleSaveCustomCategory} className="rounded-xl bg-black px-3 py-2 text-xs font-semibold text-white dark:bg-white dark:text-black">OK</button>
              <button type="button" onClick={() => setIsCreatingCategory(false)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 dark:border-neutral-800 dark:text-slate-300">X</button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Fecha</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-black focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-neutral-800">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-neutral-800 dark:text-slate-300 dark:hover:bg-neutral-900">
            Cancelar
          </button>
        )}
        <button type="submit" className="rounded-xl bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-slate-200 transition shadow-sm">
          {initialData ? 'Guardar Cambios' : 'Registrar'}
        </button>
      </div>
    </form>
  );
};