export const fmtUSD = (n: number, decimals = 0) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

export const fmtPct = (n: number, decimals = 1) => `${n.toFixed(decimals)}%`

/*
 * Below: the Toolkit's own formatting helpers, ported verbatim (src/lib/format.ts).
 * Used by the ported tool pages under src/tools/. No component there should call
 * `.toFixed()` or concatenate `'%'` directly — route everything through here.
 */

const USD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
})

const USD_WHOLE = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const USD_COMPACT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/*
 * Past a quadrillion, written-out digits stop being readable (6% for 1,000
 * years is a 29-digit figure), so amounts that large are shown in scientific
 * notation: "$2.02 × 10²⁸". An amount too large for the computer to hold at
 * all (past about 10³⁰⁸) reads as "more than $10³⁰⁸".
 */
const BIG = 1e15
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUPERSCRIPT[Number(d)]!)

function bigUSD(value: number): string | null {
  if (!Number.isFinite(value)) return Number.isNaN(value) ? '—' : `more than $10${sup(308)}`
  const abs = Math.abs(value)
  if (abs < BIG) return null
  let exp = Math.floor(Math.log10(abs))
  let mantissa = abs / 10 ** exp
  if (Number(mantissa.toFixed(2)) >= 10) {
    exp += 1
    mantissa /= 10
  }
  return `${value < 0 ? '−' : ''}$${mantissa.toFixed(2)} × 10${sup(exp)}`
}

/** Currency with cents — use when cents carry meaning (e.g. "$2,132.12"). */
export function formatUSD(value: number): string {
  return bigUSD(value) ?? USD.format(value)
}

/** Currency rounded to whole dollars — the default for large headline figures. */
export function formatUSDWhole(value: number): string {
  const big = bigUSD(value)
  if (big) return big
  if (Math.abs(value) < 100 && !Number.isInteger(value)) return USD.format(value)
  return USD_WHOLE.format(value)
}

/** Compact currency for axis ticks: $1.2M, $940K, and past a quadrillion $1.5×10²⁸. */
export function formatUSDCompact(value: number): string {
  if (Number.isFinite(value) && Math.abs(value) >= BIG) {
    const exp = Math.floor(Math.log10(Math.abs(value)))
    const m = Number((Math.abs(value) / 10 ** exp).toFixed(1))
    return `${value < 0 ? '−' : ''}$${m}×10${sup(exp)}`
  }
  const big = bigUSD(value)
  if (big) return big
  if (Math.abs(value) < 1000) return USD_WHOLE.format(value)
  return USD_COMPACT.format(value)
}

/** Percentage from a decimal rate. `0.083` → "8.3%". */
export function formatPercent(rate: number, fractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(rate)
}

/** A duration in years, read naturally: "9.0 years", "1 year", "6 months". */
export function formatYears(years: number): string {
  if (years < 1) {
    const months = Math.round(years * 12)
    if (months < 12) return `${months} month${months === 1 ? '' : 's'}`
    return '1 year'
  }
  const rounded = Math.round(years * 10) / 10
  return `${rounded} year${rounded === 1 ? '' : 's'}`
}

/** Plain grouped integer, e.g. "8,760". */
export function formatInteger(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
}

/*
 * Numbers destined for KaTeX. A raw "$" is a reserved character in TeX (it
 * renders as an error), and a bare comma in math mode gets punctuation
 * spacing — so dollars are escaped and group separators wrapped in braces:
 * texUSD(80641) → "\$80{,}641".
 */
export function texNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '\\infty'
  // toFixed switches to "2.02e+28" past 10^21, so large values are written
  // in scientific notation here too.
  if (Math.abs(value) >= BIG) {
    const exp = Math.floor(Math.log10(Math.abs(value)))
    const m = (value / 10 ** exp).toFixed(2)
    return `${m} \\times 10^{${exp}}`
  }
  const fixed = value.toFixed(decimals)
  const [int, frac] = fixed.split('.')
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, '{,}')
  return frac ? `${grouped}.${frac}` : grouped
}

export function texUSD(value: number): string {
  return `\\$${texNumber(value)}`
}
