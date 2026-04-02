import { test } from '@playwright/test'

const listShotPath = 'docs/screenshots/transactions-list.png'
const detailShotPath = 'docs/screenshots/transaction-detail.png'

test('wallet screenshots', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/')

  await page.waitForSelector('.txRow', { state: 'visible' })
  await page.waitForTimeout(250) // allow fonts/layout to settle

  await page.screenshot({ path: listShotPath })

  const airaloRow = page.locator('button[aria-label="Transaction Airalo"]').first()
  await airaloRow.click()

  await page.waitForSelector('.statusCard', { state: 'visible' })
  await page.waitForTimeout(250)

  await page.screenshot({ path: detailShotPath })
})

