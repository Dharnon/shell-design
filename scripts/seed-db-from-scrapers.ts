import { scrapeMercadona } from './scrapers/mercadona.js'
import { scrapeCarrefour } from './scrapers/carrefour.js'
import { prisma } from '../lib/db.js'
import type { NormalizedOffer } from './scrapers/types.js'

/**
 * Seeds the database with offers from all scrapers.
 * Use this for initial population or manual reseeding.
 */
async function seedDatabase(): Promise<void> {
  console.log('='.repeat(60))
  console.log('[Seed] Starting database seed from scrapers...')
  console.log('='.repeat(60))

  const startTime = Date.now()

  // Run scrapers in parallel
  console.log('[Seed] Running scrapers in parallel...')
  const [mercadonaOffers, carrefourOffers] = await Promise.all([
    scrapeMercadona().catch((err) => {
      console.error('[Seed] Mercadona scraper failed:', err)
      return [] as NormalizedOffer[]
    }),
    scrapeCarrefour().catch((err) => {
      console.error('[Seed] Carrefour scraper failed:', err)
      return [] as NormalizedOffer[]
    }),
  ])

  console.log(`[Seed] Mercadona: ${mercadonaOffers.length} offers`)
  console.log(`[Seed] Carrefour: ${carrefourOffers.length} offers`)

  // Combine and deduplicate
  const allOffers = [...mercadonaOffers, ...carrefourOffers]
  const seen = new Map<string, NormalizedOffer>()

  for (const offer of allOffers) {
    const key = `${offer.barcode ?? offer.productName}:${offer.supermarketChain}`
    if (!seen.has(key) || offer.discountPct > seen.get(key)!.discountPct) {
      seen.set(key, offer)
    }
  }

  const uniqueOffers = Array.from(seen.values())
  console.log(`[Seed] Total unique offers after dedup: ${uniqueOffers.length}`)

  // Clear expired offers first
  const now = new Date()
  const deleted = await prisma.offer.deleteMany({
    where: { endDate: { lt: now } },
  })
  console.log(`[Seed] Cleared ${deleted.count} expired offers`)

  // Upsert all unique offers
  let added = 0
  let updated = 0
  let skipped = 0

  for (const offer of uniqueOffers) {
    try {
      await prisma.offer.upsert({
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
      added++
    } catch (err) {
      if ((err as { code?: string }).code === 'P2002') {
        // Unique constraint conflict - try to update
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
            },
          })
          updated++
        } catch {
          skipped++
        }
      } else {
        skipped++
      }
    }
  }

  const totalDb = await prisma.offer.count()

  const duration = ((Date.now() - startTime) / 1000).toFixed(1)
  console.log('='.repeat(60))
  console.log(`[Seed] Complete!`)
  console.log(`[Seed] Added: ${added}, Updated: ${updated}, Skipped: ${skipped}`)
  console.log(`[Seed] Total offers in DB: ${totalDb}`)
  console.log(`[Seed] Duration: ${duration}s`)
  console.log('='.repeat(60))
}

seedDatabase()
  .then(() => {
    console.log('[Seed] Seed completed successfully')
    process.exit(0)
  })
  .catch((err) => {
    console.error('[Seed] Seed failed:', err)
    process.exit(1)
  })
