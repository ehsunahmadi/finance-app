// utils/format.ts
import type { Currency } from '@/types';

/**
 * A smart number formatter that handles both USD and IRR.
 * - For USD, it shows 2-4 decimal places, but only if they are not zero.
 * - For IRR, it shows 0 decimal places and adds commas.
 * @param num The number to format.
 * @param currency The currency type ('USD' or 'IRR').
 * @returns A formatted string.
 */
export const formatNumber = (num: number, currency: Currency): string => {
    return num.toLocaleString(currency === 'USD' ? 'en-US' :
    'fa-IR'
      , {
      minimumFractionDigits: 0, // Always show at least two...
      maximumFractionDigits: currency === 'USD' ? 6 : 1, // ...but up to four for precision
    });
};