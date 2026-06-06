import { format, parseISO, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

/**
 * Format a number as Indian currency (INR)
 */
export const formatCurrency = (amount: number, showSymbol = true): string => {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Math.abs(amount));

  const prefix = amount < 0 ? '-' : '';
  return showSymbol ? `${prefix}₹${formatted}` : `${prefix}${formatted}`;
};

/**
 * Format a number in compact form (e.g. 1.2K, 4.5L, 1.2Cr)
 */
export const formatCompactCurrency = (amount: number): string => {
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)}Cr`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(1)}L`;
  }
  if (amount >= 1_000) {
    return `₹${(amount / 1_000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
};

/**
 * Format a date string to human-readable form
 */
export const formatDate = (
  date: string | Date,
  pattern = 'dd MMM yyyy',
): string => {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, pattern);
  } catch {
    return String(date);
  }
};

/**
 * Format a date as relative time or short date
 */
export const formatRelativeDate = (date: string | Date): string => {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (isToday(d)) {
      return `Today, ${format(d, 'hh:mm a')}`;
    }
    if (isYesterday(d)) {
      return `Yesterday, ${format(d, 'hh:mm a')}`;
    }
    return format(d, 'dd MMM, hh:mm a');
  } catch {
    return String(date);
  }
};

/**
 * Format distance to now (e.g. "2 hours ago")
 */
export const formatTimeAgo = (date: string | Date): string => {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return String(date);
  }
};

/**
 * Format phone number as +91 XXXXX XXXXX
 */
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
};

/**
 * Format a number with commas (Indian numbering)
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Format percentage
 */
export const formatPercent = (value: number, decimals = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Truncate text to maxLength
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
};
