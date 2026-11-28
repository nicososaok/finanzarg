import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { CategoryData } from '../hooks/useAnalyticsData';
import { Currency } from '../../transactions/types/transaction.types';
import { formatCurrency } from '../../transactions/utils/currencyFormatter';

interface CategoryDonutChartProps {
  data: CategoryData[];
  displayCurrency: Currency;
}

const COLORS = [
  '#3b82f6', // Blue 500
  '#10b981', // Emerald 500
  '#f59e0b', // Amber 500
  '#8b5cf6', // Violet 500
  '#ec4899', // Pink 500
  '#06b6d4', // Cyan 500
  '#f97316', // Orange 500
  '#64748b', // Slate 500
];

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  data,
  displayCurrency,
}) => {
  if (data.length === 0) {
    return (
      <div className="flex h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-slate-400 shadow-sm dark:border-neutral-800 dark:bg-black">
        <p className="text-sm">No hay gastos registrados en este período.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-black">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Distribución de Gastos
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Porcentaje por categoría ({displayCurrency})
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const item = payload[0].payload as CategoryData;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-neutral-800 dark:bg-black/95">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.category}
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {formatCurrency(item.amount, displayCurrency)}
                    </p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {item.percentage}% del total
                    </p>
                  </div>
                );
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              formatter={(value) => (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};