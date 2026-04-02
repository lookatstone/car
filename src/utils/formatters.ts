const eurFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const eurCentFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numFormatter = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatEur = (value: number): string => eurFormatter.format(value);
export const formatEurCent = (value: number): string => eurCentFormatter.format(value);
export const formatKm = (value: number): string => `${numFormatter.format(value)} km`;
export const formatNum = (value: number, decimals = 0): string =>
  new Intl.NumberFormat('de-DE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);

export const formatMonths = (months: number): string => {
  if (months < 12) return `${months} Monat${months !== 1 ? 'e' : ''}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const yearStr = `${years} Jahr${years !== 1 ? 'e' : ''}`;
  return rem > 0 ? `${yearStr} und ${rem} Monat${rem !== 1 ? 'e' : ''}` : yearStr;
};

export const formatPercent = (value: number): string =>
  `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(value)} %`;
