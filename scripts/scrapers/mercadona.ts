import puppeteer, { Browser, Page } from 'puppeteer'
import type { NormalizedOffer, RawScrapedProduct } from './types.js'
import { normalizeOffer } from './normalizer.js'

const MERCADONA_OFFERS_URL = 'https://tienda.mercadona.es/ofertas'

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
  console.log(`[Mercadona] Scraping: ${categoryUrl}`)
  const results: RawScrapedProduct[] = []

  try {
    await page.goto(categoryUrl, { waitUntil: 'networkidle2', timeout: 30000 })
    // Wait for dynamic content to render
    await page.waitForSelector('[data-testid="product-card"], .product-card, [class*="product"]', {
      timeout: 10000,
    }).catch(() => {
      // Fallback: content might already be in initial HTML
    })

    // Extract product data from the page
    const products = await page.evaluate(() => {
      const items: RawScrapedProduct[] = []

      // Try multiple selectors for Mercadona's dynamic content
      const cards = document.querySelectorAll(
        '[data-testid="product-card"], article[class*="product"], .product-item, [class*="productCard"]'
      )

      cards.forEach((card) => {
        const nameEl = card.querySelector('[class*="name"], [class*="title"], h3, h2, [data-testid="product-name"]')
        const brandEl = card.querySelector('[class*="brand"], [class*="Brand"]')
        const priceOriginalEl = card.querySelector('[class*="price"][class*="original"], [class*="was"], [class*="previous"]')
        const priceOfferEl = card.querySelector('[class*="price"][class*="offer"], [class*="actual"], [class*="current"]')
        const discountEl = card.querySelector('[class*="discount"], [class*="badge"], [class*="tag"], [class*="offer"]')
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
    console.error(`[Mercadona] Error scraping ${categoryUrl}:`, err)
  }

  return results
}

export async function scrapeMercadona(): Promise<NormalizedOffer[]> {
  console.log('[Mercadona] Starting scrape...')
  const browser = await getBrowser()
  const page = await browser.newPage()

  // Set a realistic user agent
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  )

  // Set viewport
  await page.setViewport({ width: 1280, height: 800 })

  const allRawProducts: RawScrapedProduct[] = []

  try {
    // Navigate to the offers page
    console.log('[Mercadona] Navigating to offers page...')
    await page.goto(MERCADONA_OFFERS_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })

    // Wait for the page to render
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Get all category links from the offers page
    const categoryLinks = await page.evaluate(() => {
      const links: string[] = []
      document.querySelectorAll('a[href*="/categorias/"], a[href*="/ofertas/"]').forEach((a) => {
        const href = a.getAttribute('href')
        if (href && href.startsWith('/')) {
          links.push(`https://tienda.mercadona.es${href}`)
        }
      })
      return [...new Set(links)]
    })

    console.log(`[Mercadona] Found ${categoryLinks.length} category links`)

    if (categoryLinks.length === 0) {
      // Fallback: scrape from the main offers page directly
      const mainPageProducts = await scrapeCategory(page, MERCADONA_OFFERS_URL)
      allRawProducts.push(...mainPageProducts)
    } else {
      // Scrape each category
      for (const categoryUrl of categoryLinks.slice(0, 5)) {
        // Limit to first 5 categories for performance
        const products = await scrapeCategory(page, categoryUrl)
        allRawProducts.push(...products)
        await new Promise((resolve) => setTimeout(resolve, 1000)) // Polite delay
      }
    }

    // Also try to extract any products visible on the current page
    const visibleProducts = await page.evaluate(() => {
      const items: RawScrapedProduct[] = []
      document.querySelectorAll('[data-testid="product-card"], article, div[class*="product"]').forEach((el) => {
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
    console.error('[Mercadona] Error during scraping:', err)
  } finally {
    await browser.close()
  }

  // Normalize all products
  const normalized = allRawProducts
    .filter((p) => p.name && p.name.length > 2)
    .map((raw) => normalizeOffer(raw, 'mercadona'))

  console.log(`[Mercadona] Scraping complete. Found ${normalized.length} offers.`)
  return normalized
}

// Allow running directly with tsx
if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeMercadona()
    .then((offers) => {
      console.log(JSON.stringify(offers, null, 2))
    })
    .catch(console.error)
}
