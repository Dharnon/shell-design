import { scrapeMercadona } from './scrapers/mercadona.js'
import { scrapeCarrefour } from './scrapers/carrefour.js'
import type { NormalizedOffer } from './scrapers/types.js'
import { prisma } from '../lib/db.js'

interface ScrapeResult {
  chain: string
  offers: NormalizedOffer[]
  duration: number
  error?: string
}

async function runScrapers(): Promise<void> {
  console.log('='.repeat(60))
  console.log('[Scrapers] Starting supermarket scraper pipeline...')
  console.log('='.repeat(60))

  const startTime = Date.now()

  // Run all scrapers in parallel
  const results = await Promise.allSettled([
    runWithTimeout(scrapeMercadona(), 120_000, 'mercadona'),
    runWithTimeout(scrapeCarrefour(), 120_000, 'carrefour'),
  ])

  const scrapeResults: ScrapeResult[] = results.map((r, i) => {
    if (r.status === 'fulfilled') {
      return { chain: ['mercadona', 'carrefour'][i], offers: r.value, duration: 0 }
    } else {
      return { chain: ['mercadona', 'carrefour'][i], offers: [], duration: 0, error: String(r.reason) }
    }
  })

  // Calculate durations
  for (const result of scrapeResults) {
    const t0 = Date.now()
    console.log(`[${result.chain}] Scraped ${result.offers.length} offers${result.error ? ` (ERROR: ${result.error})` : ''}`)
  }

  // Deduplicate by barcode (prefer highest discount when duplicates exist)
  const allOffers = scrapeResults.flatMap((r) => r.offers)
  const deduplicated = deduplicateOffers(allOffers)
  console.log(`[Dedup] ${allOffers.length} raw → ${deduplicated.length} unique offers`)

  // Upsert into database
  const { added, updated, errors } = await upsertOffers(deduplicated)

  const totalDuration = ((Date.now() - startTime) / 1000).toFixed(1)
  console.log('='.repeat(60))
  console.log(`[Summary] Added: ${added}, Updated: ${updated}, Errors: ${errors}`)
  console.log(`[Summary] Total duration: ${totalDuration}s`)
  console.log('='.repeat(60))
}

function deduplicateOffers(offers: NormalizedOffer[]): NormalizedOffer[] {
  const seen = new Map<string, NormalizedOffer>()

  for (const offer of offers) {
    const key = `${offer.barcode ?? offer.productName}:${offer.supermarketChain}`

    if (seen.has(key)) {
      const existing = seen.get(key)!
      // Keep the one with the higher discount
      if (offer.discountPct > existing.discountPct) {
        seen.set(key, offer)
      }
    } else {
      seen.set(key, offer)
    }
  }

  return Array.from(seen.values())
}

async function upsertOffers(offers: NormalizedOffer[]): Promise<{ added: number; updated: number; errors: number }> {
  let added = 0
  let updated = 0
  let errors = 0

  for (const offer of offers) {
    try {
      const result = await prisma.offer.upsert({
        where: {
          barcode_supermarketChain_startDate: offer.barcode
            ? {
                barcode: offer.barcode,
                supermarketChain: offer.supermarketChain,
                startDate: offer.startDate,
              }
            : undefined,
        },
        create: {
          productName: offer.productName,
          brand: offer.brand,
          categoryName: offer.categoryName,
          supermarketChain: offer.supermarketChain,
          priceOriginal: offer.priceOriginal,
          priceOffer: offer.priceOffer,
          discountPct: offer.discountPct,
          startDate: offer.startDate,
          endDate: offer.endDate,
          imageUrl: offer.imageUrl,
          barcode: offer.barcode,
        },
        update: {
          priceOriginal: offer.priceOriginal,
          priceOffer: offer.priceOffer,
          discountPct: offer.discountPct,
          endDate: offer.endDate,
          imageUrl: offer.imageUrl,
        },
      })

      if (!result) {
        added++
      } else {
        updated++
      }
    } catch (err) {
      // If barcode is unique-constrained and we don't have it, try without the unique constraint
      if ((err as { code?: string }).code === 'P2002') {
        try {
          await prisma.offer.updateMany({
            where: {
              productName: offer.productName,
              supermarketChain: offer.supermarketChain,
              startDate: offer.startDate,
            },
            data: {
              priceOriginal: offer.priceOriginal,
              priceOffer: offer.priceOffer,
              discountPct: offer.discountPct,
              endDate: offer.endDate,
              imageUrl: offer.imageUrl,
            },
          })
          updated++
        } catch {
          errors++
        }
      } else {
        errors++
      }
    }
  }

  return { added, updated, errors }
}

async function runWithTimeout<T>(promise: Promise<T>, ms: number, name: string): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`${name} timed out after ${ms}ms`)), ms)
  )
  return Promise.race([promise, timeout])
}

// Allow running directly
runScrapers()
  .then(() => {
    console.log('[Scrapers] Pipeline completed successfully')
    process.exit(0)
  })
  .catch((err) => {
    console.error('[Scrapers] Pipeline failed:', err)
    process.exit(1)
  })
