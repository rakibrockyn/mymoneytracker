/**
 * MoneyTrack BD - Financial Formatting Utilities
 * Handles BDT currency, Bengali numerals, and Asia/Dhaka timestamps
 */

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumerals(numStr: string | number): string {
  const str = String(numStr);
  return str.replace(/\d/g, (d) => BENGALI_DIGITS[parseInt(d, 10)]);
}

/**
 * Format currency in Bangladeshi Taka (BDT)
 * Supports Indian/Bangladeshi numbering system (Lakhs & Crores) or standard format
 */
export function formatBDT(
  amount: number,
  options?: {
    useBengali?: boolean;
    showSign?: boolean;
    includeSymbol?: boolean;
    compact?: boolean;
  }
): string {
  const {
    useBengali = false,
    showSign = false,
    includeSymbol = true,
    compact = false,
  } = options || {};

  const absAmount = Math.abs(amount);
  let formattedNumber = '';

  if (compact && absAmount >= 10000000) {
    // 1 Crore = 10,000,000
    const crores = (absAmount / 10000000).toFixed(2).replace(/\.00$/, '');
    formattedNumber = `${crores} Cr`;
  } else if (compact && absAmount >= 100000) {
    // 1 Lakh = 100,000
    const lakhs = (absAmount / 100000).toFixed(1).replace(/\.0$/, '');
    formattedNumber = `${lakhs} L`;
  } else {
    // Format with commas using en-IN/en-BD style (e.g., 1,50,000)
    try {
      formattedNumber = new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 0,
      }).format(Math.round(absAmount));
    } catch {
      formattedNumber = Math.round(absAmount).toLocaleString();
    }
  }

  if (useBengali) {
    formattedNumber = toBengaliNumerals(formattedNumber);
  }

  const sign = showSign && amount > 0 ? '+' : amount < 0 ? '-' : '';
  const symbol = includeSymbol ? (useBengali ? '৳ ' : '৳ ') : '';

  return `${sign}${symbol}${formattedNumber}`;
}

/**
 * Format date for Bangladesh (Asia/Dhaka)
 */
export function formatDateBD(
  dateInput: string | Date,
  format: 'short' | 'medium' | 'full' | 'time' | 'relative' = 'medium',
  useBengali = false
): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (format === 'relative') {
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka',
    });
    if (isToday) return useBengali ? `আজ, ${toBengaliNumerals(timeStr)}` : `Today, ${timeStr}`;
    if (isYesterday) return useBengali ? `গতকাল, ${toBengaliNumerals(timeStr)}` : `Yesterday, ${timeStr}`;
  }

  if (format === 'time') {
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka',
    });
    return useBengali ? toBengaliNumerals(timeStr) : timeStr;
  }

  if (format === 'short') {
    // e.g. 28 Oct
    const str = date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Dhaka',
    });
    return useBengali ? toBengaliNumerals(str) : str;
  }

  if (format === 'full') {
    // e.g. Wednesday, 28 October 2026
    const str = date.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Dhaka',
    });
    return useBengali ? toBengaliNumerals(str) : str;
  }

  // medium e.g. 28 Oct 2026
  const str = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
  return useBengali ? toBengaliNumerals(str) : str;
}

/**
 * Truncate long strings safely
 */
export function truncate(text: string, maxLength: number): string {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}
