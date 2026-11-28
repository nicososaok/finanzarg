import React, { useRef } from 'react';
import { Download, Upload } from 'lucide-react';

interface Transaction {
  id: string;
  amount: number;
  type: string;
  category: string;
  description: string;
  date: string;
}

interface DataBackupProps {
  transactions: Transaction[];
  onImportTransactions: (imported: Transaction[]) => void;
}

export const DataBackup: React.FC<DataBackupProps> = ({ transactions, onImportTransactions }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    if (transactions.length === 0) {
      alert('No hay transacciones para exportar.');
      return;
    }
    const headers = ['id', 'amount', 'type', 'category', 'description', 'date'];
    const rows = transactions.map(t => [t.id, t.amount, t.type, `"${t.category}"`, `"${t.description}"`, t.date].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finanzarg_backup_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;
      const lines = content.trim().split('\n');
      if (lines.length <= 1) return;

      const imported: Transaction[] = [];
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',');
        if (parts.length >= 6) {
          imported.push({
            id: parts[0].trim(),
            amount: parseFloat(parts[1].trim()),
            type: parts[2].trim(),
            category: parts[3].trim().replace(/^"|"$/g, ''),
            description: parts[4].trim().replace(/^"|"$/g, ''),
            date: parts[5].trim()
          });
        }
      }

      if (imported.length > 0) {
        onImportTransactions(imported);
        alert(`¡Se importaron ${imported.length} transacciones exitosamente!`);
      } else {
        alert('Formato de archivo inválido.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="p-4 rounded-2xl border shadow-sm flex flex-wrap items-center justify-between gap-4 bg-white border-slate-200 dark:bg-neutral-900/80 dark:border-neutral-800">
      <div>
        <h3 className="text-sm font-semibold">Copia de Seguridad (Backup)</h3>
        <p className="text-xs text-slate-400">Exportá o importá tus transacciones en formato CSV.</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-black rounded-xl text-xs font-medium transition shadow-sm"
        >
          <Download className="w-4 h-4" /> Exportar CSV
        </button>

        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        <label
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-700 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition shadow-sm cursor-pointer"
        >
          <Upload className="w-4 h-4" /> Importar CSV
        </label>
      </div>
    </div>
  );
};