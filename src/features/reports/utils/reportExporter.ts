import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Transaction, Currency } from '../../transactions/types/transaction.types';
import { formatCurrency, roundAmount } from '../../transactions/utils/currencyFormatter';
import { todayISO } from '../../transactions/utils/dateFormatter';

/**
 * 1. Exportación a CSV compatible con Excel en español (punto y coma y BOM UTF-8)
 */
export const exportToCsv = (transactions: Transaction[], filename = 'finanzarg_reporte.csv') => {
  if (transactions.length === 0) return;

  const headers = ['ID', 'Fecha', 'Tipo', 'Categoría', 'Descripción', 'Monto', 'Moneda', 'Método de Pago', 'Etiquetas'];

  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    tx.type === 'income' ? 'Ingreso' : 'Egreso',
    `"${tx.category}"`,
    `"${tx.description.replace(/"/g, '""')}"`, // Escapar comillas dobles
    tx.amount.toString().replace('.', ','),     // Formato numérico compatible con Excel ES
    tx.currency,
    tx.paymentMethod,
    `"${tx.tags.join(', ')}"`,
  ]);

  const csvContent = [
    headers.join(';'),
    ...rows.map((row) => row.join(';')),
  ].join('\r\n');

  // Agregar BOM (\uFEFF) para que Excel reconozca UTF-8 automáticamente (tildes y ñ)
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * 2. Exportación a PDF ejecutivo con jspdf-autotable
 */
interface ExportPdfOptions {
  transactions: Transaction[];
  displayCurrency: Currency;
  /** Convierte cada transacción a `displayCurrency` (el `normalizeAmount` de useTransactions) */
  normalizeAmount: (tx: Transaction) => number;
  periodLabel?: string;
}

export const exportToPdf = ({
  transactions,
  displayCurrency,
  normalizeAmount,
  periodLabel = 'Histórico completo',
}: ExportPdfOptions) => {
  const doc = new jsPDF();

  // Encabezado corporativo
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text('FinanzArg - Resumen Ejecutivo', 14, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text(`Período: ${periodLabel}`, 14, 26);
  doc.text(`Generado el: ${new Date().toLocaleDateString('es-AR')}`, 14, 32);

  // Totales rápidos del reporte
  // Los totales se convierten a la moneda del reporte; el detalle muestra cada monto en su moneda original
  const totalIncome = roundAmount(
    transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + normalizeAmount(t), 0)
  );

  const totalExpense = roundAmount(
    transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + normalizeAmount(t), 0)
  );

  const netBalance = roundAmount(totalIncome - totalExpense);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Resumen de Movimientos Filtrados:', 14, 44);

  // Tabla con los totales
  (doc as any).autoTable({
    startY: 48,
    head: [['Total Ingresos', 'Total Egresos', 'Balance Neto']],
    body: [
      [
        formatCurrency(totalIncome, displayCurrency),
        formatCurrency(totalExpense, displayCurrency),
        formatCurrency(netBalance, displayCurrency),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' }, // Azul principal
    bodyStyles: { textColor: [30, 41, 59], fontStyle: 'bold' },
    columnStyles: {
      2: { textColor: netBalance >= 0 ? [16, 185, 129] : [244, 63, 94] }, // Verde si positivo, Rojo si negativo
    },
  });

  // Tabla detallada de transacciones
  const tableRows = transactions.map((tx) => [
    tx.date,
    tx.type === 'income' ? 'Ingreso' : 'Egreso',
    tx.category,
    tx.description,
    formatCurrency(tx.amount, tx.currency),
    tx.paymentMethod.replace('_', ' '),
  ]);

  (doc as any).autoTable({
    startY: (doc as any).lastAutoTable.finalY + 10,
    head: [['Fecha', 'Tipo', 'Categoría', 'Descripción', 'Monto', 'Método']],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [71, 85, 105], textColor: 255, fontSize: 9 }, // Slate 600
    bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      4: { halign: 'right' },
    },
  });

  // Guardar archivo PDF
  doc.save(`finanzarg_reporte_${todayISO()}.pdf`);
};