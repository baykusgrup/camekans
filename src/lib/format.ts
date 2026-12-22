const MONTHS_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

/** 'YYYY-MM-DD HH:mm:ss' -> '9 Mart 2021' */
export function formatDateTR(dateStr: string): string {
  const datePart = String(dateStr || '').split(' ')[0];
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return `${d} ${MONTHS_TR[m - 1] ?? ''} ${y}`;
}

/** Türkçe karakterleri sadeleştirip arama için normalize eder. */
export function normalizeSearch(value: string): string {
  return String(value || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pluralizeComments(count: number): string {
  return `${count} yorum`;
}
