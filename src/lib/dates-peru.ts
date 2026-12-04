export const PERU_HOLIDAYS_2026_2027 = [
  '2026-12-08', '2026-12-09', '2026-12-25',
  '2027-01-01', '2027-03-25', '2027-03-26', '2027-05-01', '2027-06-07',
  '2027-06-29', '2027-07-23', '2027-07-28', '2027-07-29', '2027-08-06',
  '2027-08-30', '2027-10-08', '2027-11-01', '2027-12-08', '2027-12-09', '2027-12-25',
];

export function getTodayLimaIso(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Calcula la fecha límite legal sumando días hábiles (lunes a viernes)
 * excluyendo los feriados oficiales del Perú en formato YYYY-MM-DD.
 */
export function calculateBusinessDueDate(startDateIso: string, holidaysIso: string[], businessDays = 15): string {
  const holidaySet = new Set(holidaysIso);
  const [y, m, d] = startDateIso.slice(0, 10).split('-').map(Number);
  const current = new Date(Date.UTC(y, m - 1, d));
  let added = 0;

  while (added < businessDays) {
    current.setUTCDate(current.getUTCDate() + 1);
    const day = current.getUTCDay();
    const iso = current.toISOString().slice(0, 10);
    if (day >= 1 && day <= 5 && !holidaySet.has(iso)) {
      added += 1;
    }
  }
  return current.toISOString().slice(0, 10);
}

export function remainingBusinessDays(todayIso: string, dueDateIso: string, holidaysIso: string[]): number {
  const holidaySet = new Set(holidaysIso);
  const [y1, m1, d1] = todayIso.slice(0, 10).split('-').map(Number);
  const [y2, m2, d2] = dueDateIso.slice(0, 10).split('-').map(Number);
  const start = new Date(Date.UTC(y1, m1 - 1, d1));
  const end = new Date(Date.UTC(y2, m2 - 1, d2));

  if (end <= start) return 0;

  let count = 0;
  const cursor = new Date(start);
  while (cursor < end) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const day = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (day >= 1 && day <= 5 && !holidaySet.has(iso)) {
      count += 1;
    }
  }
  return count;
}
