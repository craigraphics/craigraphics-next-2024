import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const monthNames = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

export function formatDate(dateString: string, locale: 'en' | 'es'): string {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  let day: number;
  let monthIndex: number;
  let year: number;

  if (isoMatch) {
    year = Number(isoMatch[1]);
    monthIndex = Number(isoMatch[2]) - 1;
    day = Number(isoMatch[3]);
  } else {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return dateString;
    }
    day = date.getUTCDate();
    monthIndex = date.getUTCMonth();
    year = date.getUTCFullYear();
  }

  const month = monthNames[locale]?.[monthIndex];
  if (!month) {
    return dateString;
  }

  if (locale === 'en') {
    return `${month} ${day}, ${year}`;
  }
  return `${day} de ${month} de ${year}`;
}
