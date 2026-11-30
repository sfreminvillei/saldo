export function todayLocal(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function assertDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new TypeError('Fecha inválida');
  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) throw new TypeError('Fecha inválida');
  return date;
}

export function formatDate(date) {
  assertDate(date);
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day));
}
