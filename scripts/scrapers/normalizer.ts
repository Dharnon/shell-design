import type { NormalizedOffer, RawScrapedProduct, SupermarketChain } from './types.js'

/**
 * Parse a Spanish-format price string to a number.
 * Handles: "1,50 €", "1,50", "€1.50", "1.50€", etc.
 */
export function parseSpanishPrice(priceStr: string | undefined): number {
  if (!priceStr) return 0
  // Remove currency symbols and whitespace
  let cleaned = priceStr.replace(/[€\s]/g, '').trim()
  // Handle both comma and dot as decimal separator
  // Spanish format uses comma: "1,50" = 1.50
  // But also handle "1.50" if present
  const hasCommaDecimal = cleaned.includes(',') && cleaned.includes('.') === false
  const lastCommaIndex = cleaned.lastIndexOf(',')

  if (hasCommaDecimal && lastCommaIndex === cleaned.length - 3) {
    // "1,50" → 1.50
    cleaned = cleaned.replace(',', '.')
  } else if (cleaned.includes(',') && !cleaned.includes('.')) {
    // "150,50" → 150.50
    cleaned = cleaned.replace(',', '.')
  } else {
    // "1.50" → keep as is (or "1,50" without 3-digit decimal)
    cleaned = cleaned.replace(',', '')
  }

  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

/**
 * Parse discount percentage string.
 * Handles: "20%", "20", "2x1", "-20%", etc.
 */
export function parseDiscount(discountStr: string | undefined): number {
  if (!discountStr) return 0
  const cleaned = discountStr.replace('%', '').replace('-', '').trim()

  // Handle "2x1" type promotions → approximate as 50%
  if (cleaned.toLowerCase().includes('x')) {
    return 50 // approximate
  }

  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : Math.max(0, Math.min(100, num))
}

/**
 * Calculate discount percentage from original and offer price.
 */
export function calculateDiscountPct(priceOriginal: number, priceOffer: number): number {
  if (priceOriginal <= 0) return 0
  const pct = ((priceOriginal - priceOffer) / priceOriginal) * 100
  return Math.round(pct * 100) / 100
}

/**
 * Normalize a date string to a Date object.
 * Handles: ISO strings, Spanish format "dd/mm/yyyy", "yyyy-mm-dd", etc.
 */
export function parseDate(dateStr: string | Date | undefined): Date {
  if (!dateStr) return new Date()
  if (dateStr instanceof Date) return dateStr

  // Try ISO format first
  const isoDate = new Date(dateStr)
  if (!isNaN(isoDate.getTime())) return isoDate

  // Try Spanish format dd/mm/yyyy
  const spanishMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (spanishMatch) {
    const [, day, month, year] = spanishMatch
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
  }

  return new Date()
}

/**
 * Get date range for an offer. If no dates provided, assume current week.
 */
export function getDefaultDateRange(): { startDate: Date; endDate: Date } {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() + mondayOffset)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return { startDate: startOfWeek, endDate: endOfWeek }
}

/**
 * Normalize a raw scraped product into a NormalizedOffer.
 */
export function normalizeOffer(
  raw: RawScrapedProduct,
  chain: SupermarketChain,
  overrides?: Partial<NormalizedOffer>
): NormalizedOffer {
  const priceOriginal = parseSpanishPrice(raw.priceOriginal)
  const priceOffer = parseSpanishPrice(raw.priceOffer)
  const discountPct = parseDiscount(raw.discount) || calculateDiscountPct(priceOriginal, priceOffer)

  const { startDate, endDate } = overrides?.startDate
    ? { startDate: overrides.startDate as Date, endDate: overrides.endDate as Date }
    : getDefaultDateRange()

  return {
    productName: raw.name?.trim() ?? 'Unknown Product',
    brand: raw.brand?.trim(),
    categoryName: raw.category?.trim() ?? 'General',
    supermarketChain: chain,
    priceOriginal,
    priceOffer: priceOffer || priceOriginal,
    discountPct,
    startDate,
    endDate,
    imageUrl: raw.imageUrl,
    barcode: raw.barcode,
    ...overrides,
  }
}
