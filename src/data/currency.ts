type Currency = { symbol: string; locale: string; steps: [number, number, number, number] }

/* Budget steps are round numbers in each currency, not converted at a daily rate */
const currencies = {
  INR: { symbol: '₹', locale: 'en-IN', steps: [50000, 150000, 500000, 1500000] },
  USD: { symbol: '$', locale: 'en-US', steps: [1000, 3000, 8000, 20000] },
  GBP: { symbol: '£', locale: 'en-GB', steps: [750, 2500, 6000, 15000] },
  AED: { symbol: 'AED ', locale: 'en-US', steps: [3500, 11000, 30000, 75000] },
  SGD: { symbol: 'S$', locale: 'en-SG', steps: [1500, 4000, 10000, 25000] },
  AUD: { symbol: 'A$', locale: 'en-AU', steps: [1500, 4500, 12000, 30000] },
  CAD: { symbol: 'C$', locale: 'en-CA', steps: [1500, 4000, 11000, 27000] },
  EUR: { symbol: '€', locale: 'en-IE', steps: [1000, 3000, 7500, 18000] },
} satisfies Record<string, Currency>

export const countries: Record<string, keyof typeof currencies> = {
  India: 'INR',
  'United States': 'USD',
  'United Kingdom': 'GBP',
  'United Arab Emirates': 'AED',
  Singapore: 'SGD',
  Australia: 'AUD',
  Canada: 'CAD',
  Germany: 'EUR',
  Other: 'USD',
}

export const currencyFor = (country: string) => countries[country] ?? 'USD'

/** Budget choices in the country's own currency. Empty until a country is chosen. */
export function budgetBands(country: string) {
  if (!country) return []
  const { symbol, locale, steps } = currencies[currencyFor(country)]
  const [a, b, c, d] = steps.map((n) => symbol + n.toLocaleString(locale))
  return ['Not sure yet', `Under ${a}`, `${a} to ${b}`, `${b} to ${c}`, `${c} to ${d}`, `${d} or more`]
}
