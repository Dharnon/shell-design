import cron from 'node-cron'
import { runScrapers } from './run-scrapers.js'

console.log('[Scheduler] Starting scraper scheduler...')
console.log('[Scheduler] Schedule: every 2 hours for regular scrape, midnight for deep refresh')

let isRunning = false

async function runAllScrapers(deep = false): Promise<void> {
  if (isRunning) {
    console.log('[Scheduler] Already running, skipping this cycle.')
    return
  }

  isRunning = true
  const type = deep ? 'DEEP REFRESH' : 'REGULAR SCRAPE'
  console.log(`[Scheduler] Starting ${type} at ${new Date().toISOString()}`)

  try {
    // Dynamically import run-scrapers to avoid circular issues
    const { runScrapers: run } = await import('./run-scrapers.js')
    await run()
    console.log(`[Scheduler] ${type} completed at ${new Date().toISOString()}`)
  } catch (err) {
    console.error(`[Scheduler] ${type} failed:`, err)
  } finally {
    isRunning = false
  }
}

// Every 2 hours: run all scrapers
cron.schedule('0 */2 * * *', () => {
  console.log('[Scheduler] Triggering 2-hour scrape...')
  runAllScrapers(false)
})

// Every day at midnight: deep refresh
cron.schedule('0 0 * * *', () => {
  console.log('[Scheduler] Triggering midnight deep refresh...')
  runAllScrapers(true)
})

// Also allow manual trigger via environment variable or first-run
const firstRun = process.env.SCRAPER_FIRST_RUN ?? 'true'
if (firstRun === 'true') {
  console.log('[Scheduler] Running initial scrape on startup...')
  runAllScrapers(false)
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('[Scheduler] Received SIGINT, shutting down...')
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('[Scheduler] Received SIGTERM, shutting down...')
  process.exit(0)
})

console.log('[Scheduler] Scheduler is running. Press Ctrl+C to stop.')
