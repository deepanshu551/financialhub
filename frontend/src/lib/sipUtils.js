// Utilities for SIP day-of-month handling

export function computeNextSipDate(sipDay, frequency = 'Monthly') {
  const day = parseInt(sipDay, 10);
  if (!day || day < 1 || day > 31) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yyyy = today.getFullYear();
  const mm = today.getMonth();
  const lastDay = new Date(yyyy, mm + 1, 0).getDate();
  let candidate = new Date(yyyy, mm, Math.min(day, lastDay));
  if (candidate <= today) {
    const step = frequency === 'Yearly' ? 12 : frequency === 'Quarterly' ? 3 : 1;
    const nextMonth = mm + step;
    const lastDayNext = new Date(yyyy, nextMonth + 1, 0).getDate();
    candidate = new Date(yyyy, nextMonth, Math.min(day, lastDayNext));
  }
  return candidate.toISOString();
}

export function ordinal(n) {
  const num = parseInt(n, 10);
  if (!num) return '';
  const s = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function sipCadenceLabel(sipDay, frequency = 'Monthly') {
  if (!sipDay) return '';
  const suffix = frequency === 'Yearly' ? 'year' : frequency === 'Quarterly' ? 'quarter' : 'month';
  return `${ordinal(sipDay)} of every ${suffix}`;
}
