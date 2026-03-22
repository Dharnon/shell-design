import puppeteer, { Browser, Page } from 'puppeteer'
import type { NormalizedOffer, RawScrapedProduct } from './types.js'
import { normalizeOffer } from './normalizer.js'

const CARREFOUR_OFFERS_URL = 'https://www.carrefour.es/ofertas'

async function getBrowser(): Promise<Browser> {
  return puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
    ],
  })
}

async function scrapeCategory(page: Page, categoryUrl: string): Promise<RawScrapedProduct[]> {
  console.log(`[Carrefour] Scraping: ${categoryUrl}`)
  const results: RawScrapedProduct[] = []

  try {
    await page.goto(categoryUrl, { waitUntil: 'networkidle2', timeout: 30000 })
    await page.waitForSelector('[class*="product"], [data-testid*="product"]', {
      timeout: 10000,
    }).catch(() => {})

    const products = await page.evaluate(() => {
      const items: RawScrapedProduct[] = []

      const cards = document.querySelectorAll(
        '[data-testid*="product"], [class*="product-card"], [class*="productCard"], article, [class*="offer"]'
      )

      cards.forEach((card) => {
        const nameEl = card.querySelector('[class*="name"], [class*="title"], [data-testid*="name"], h3, h2')
        const brandEl = card.querySelector('[class*="brand"], [class*="Brand"], [data-testid*="brand"]')
        const priceOriginalEl = card.querySelector('[class*="original"], [class*="was"], [class*="previous"], [data-testid*="original"]')
        const priceOfferEl = card.querySelector('[class*="offer"], [class*="price"], [class*="current"], [data-testid*="price"]')
        const discountEl = card.querySelector('[class*="discount"], [class*="badge"], [class*="tag"], [class*="percentage"]')
        const imgEl = card.querySelector('img')
        const categoryEl = card.querySelector('[class*="category"], [class*="Category"]')

        if (nameEl) {
          items.push({
            name: nameEl.textContent?.trim() ?? '',
            brand: brandEl?.textContent?.trim(),
            category: categoryEl?.textContent?.trim(),
            priceOriginal: priceOriginalEl?.textContent?.trim(),
            priceOffer: priceOfferEl?.textContent?.trim(),
            discount: discountEl?.textContent?.trim(),
            imageUrl: imgEl?.getAttribute('src') ?? imgEl?.getAttribute('data-src'),
          })
        }
      })

      return items
    })

    results.push(...products)
  } catch (err) {
    console.error(`[Carrefour] Error scraping ${categoryUrl}:`, err)
  }

  return results
}

export async function scrapeCarrefour(): Promise<NormalizedOffer[]> {
  console.log('[Carrefour] Starting scrape...')
  const browser = await getBrowser()
  const page = await browser.newPage()

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  )
  await page.setViewport({ width: 1280, height: 800 })

  const allRawProducts: RawScrapedProduct[] = []

  try {
    console.log('[Carrefour] Navigating to offers page...')
    await page.goto(CARREFOUR_OFFERS_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Get category links
    const categoryLinks = await page.evaluate(() => {
      const links: string[] = []
      document.querySelectorAll('a[href*="/categorias/"], a[href*="/ofertas/"]').forEach((a) => {
        const href = a.getAttribute('href')
        if (href && !href.startsWith('http') && !href.startsWith('//')) {
          links.push(`https://www.carrefour.es${href}`)
        } else if (href?.startsWith('http')) {
          links.push(href)
        }
      })
      return [...new Set(links)]
    })

    console.log(`[Carrefour] Found ${categoryLinks.length} category links`)

    if (categoryLinks.length === 0) {
      const mainPageProducts = await scrapeCategory(page, CARREFOUR_OFFERS_URL)
      allRawProducts.push(...mainPageProducts)
    } else {
      for (const categoryUrl of categoryLinks.slice(0, 5)) {
        const products = await scrapeCategory(page, categoryUrl)
        allRawProducts.push(...products)
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }

    // Extract visible products
    const visibleProducts = await page.evaluate(() => {
      const items: RawScrapedProduct[] = []
      document.querySelectorAll('[data-testid*="product"], [class*="product"]').forEach((el) => {
        const nameEl = el.querySelector('h3, h2, [class*="name"], [class*="title"]')
        const priceEls = el.querySelectorAll('[class*="price"], span[class*="Price"]')
        const imgEl = el.querySelector('img')

        if (nameEl && nameEl.textContent?.trim()) {
          items.push({
            name: nameEl.textContent.trim(),
            priceOffer: priceEls[0]?.textContent?.trim(),
            priceOriginal: priceEls[1]?.textContent?.trim(),
            imageUrl: imgEl?.getAttribute('src'),
          })
        }
      })
      return items
    })

    allRawProducts.push(...visibleProducts)
  } catch (err) {
    console.error('[Carrefour] Error during scraping:', err)
  } finally {
    await browser.close()
  }

  const normalized = allRawProducts
    .filter((p) => p.name && p.name.length > 2)
    .map((raw) => normalizeOffer(raw, 'carrefour'))

  console.log(`[Carrefour] Scraping complete. Found ${normalized.length} offers.`)
  return normalized
}

if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeCarrefour()
    .then((offers) => {
      console.log(JSON.stringify(offers, null, 2))
    })
    .catch(console.error)
}
