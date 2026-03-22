export type SupermarketChain = 'mercadona' | 'carrefour' | 'dia' | 'lidl' | 'aldi' | 'consum' | 'eroski'

export interface NormalizedOffer {
  productName: string
  brand?: string
  categoryName: string
  supermarketChain: SupermarketChain
  priceOriginal: number
  priceOffer: number
  discountPct: number
  startDate: Date
  endDate: Date
  imageUrl?: string
  barcode?: string
}

/** Raw product data extracted directly from a scraper before normalization */
export interface RawScrapedProduct {
  name: string
  brand?: string
  category?: string
  priceOriginal?: string // e.g. "1,50 €" or "3,50"
  priceOffer?: string // e.g. "1,50 €" or "1,25 €"
  discount?: string // e.g. "20%" or "2x1"
  imageUrl?: string
  barcode?: string
  startDate?: string
  endDate?: string
}
