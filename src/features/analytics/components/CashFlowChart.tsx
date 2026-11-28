import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MonthlyCashFlowData } from '../hooks/useAnalyticsData';
import { Currency } from '../../transactions/types/transaction.types';
import { formatCurrency } from '../../transactions/utils/currencyFormatter';

interface CashFlowChartProps {
  data: MonthlyCashFlowData[];
  displayCurrency: Currency;
}

export const CashFlowChart: React.FC<CashFlowChartProps> = ({
  data,
  displayCurrency,
}) => {
  if (data.length === 0) {
    return (
      <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-neutral-800 bg-black p-6 text-slate-400 shadow-sm">
        <p className="text-sm">No hay movimientos suficientes para graficar la evolución.</p>
      </div>
    );
  }

  // Formato compacto para el eje Y (ej. $ 150k o $ 1.2M)
  const formatYAxis = (value: number) => {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
    return `$${value}`;
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-black">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Evolución de Flujo de Caja
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Comparativa mensual de ingresos vs. egresos ({displayCurrency})
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#64748b"
              opacity={0.45}
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'currentColor', fontSize: 12 }}
              className="text-slate-600 dark:text-slate-300"
              dy={10}
            />

            <YAxis
              tickFormatter={formatYAxis}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'currentColor', fontSize: 12 }}
              className="text-slate-600 dark:text-slate-300"
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const row = payload[0].payload as MonthlyCashFlowData;

                return (
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-neutral-800 dark:bg-black/95">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {label}
                    </p>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-emerald-600 dark:text-emerald-400">Ingresos:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(row.income, displayCurrency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-rose-600 dark:text-rose-400">Egresos:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(row.expense, displayCurrency)}
                        </span>
                      </div>
                      <div className="mt-1 border-t border-slate-200 pt-1 dark:border-neutral-800">
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            Balance:
                          </span>
                          <span
                            className={`font-bold ${row.balance >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                              }`}
                          >
                            {formatCurrency(row.balance, displayCurrency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            <Legend
              verticalAlign="top"
              align="right"
              height={36}
              iconType="rect"
              formatter={(value) => (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {value === 'income'
                    ? 'Ingresos'
                    : value === 'expense'
                      ? 'Egresos'
                      : 'Balance'}
                </span>
              )}
            />

            <Bar
              dataKey="income"
              name="income"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />

            <Bar
              dataKey="expense"
              name="expense"
              fill="#f43f5e"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />

            <Line
              type="monotone"
              dataKey="balance"
              name="balance"
              stroke="#6366f1"
              strokeWidth={2}
              dot={{ r: 3.5, fill: '#6366f1' }}
              activeDot={{ r: 5.5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};