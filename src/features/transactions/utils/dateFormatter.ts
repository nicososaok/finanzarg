/**
 * Fecha de hoy en formato YYYY-MM-DD según la hora LOCAL del usuario.
 * No usar `toISOString()` para esto: convierte a UTC y en Argentina (UTC-3)
 * devuelve el día siguiente a partir de las 21:00.
 */
export const todayISO = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDateDDMMYY = (dateStr: string): string => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year.slice(2)}`;
};