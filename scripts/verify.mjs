import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const url = process.argv[2] || 'http://127.0.0.1:4173/'
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const errors = []
  for (const width of [1440, 1024, 768, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width >= 768 ? 940 : 844 },
      isMobile: width < 768,
      hasTouch: width < 768,
      locale: 'zh-TW',
    })
    page.setDefaultTimeout(8000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (!r.ok() && r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    await page.goto(url, { timeout: 25000 })
    const first = page.locator('article').first()
    await first.waitFor()
    const name = await first.locator('h2').innerText()
    const readyImage = () =>
      first.locator('img').evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      })
    assert.equal(await readyImage(), 1360)
    const checkWidth = async () =>
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
        'Overflow at ' + width,
      )
    const screenshot = async (label) => {
      if (shots) await readyImage()
      if (shots) await page.screenshot({ path: shots + '/' + width + label + '.png', fullPage: true })
    }
    await checkWidth()
    await screenshot('grid')
    assert.match(
      await first.locator('.visit').getAttribute('href'),
      /^https:\/\/jacky33226\.github\.io\/web-/,
    )
    assert.match(
      await first.locator('.source').getAttribute('href'),
      /^https:\/\/github\.com\/jacky33226\/web-/,
    )
    await page.locator('#query').fill('no-example-xz001')
    await page.locator('#empty').waitFor()
    await page.locator('#clear').click()
    await page.locator('#query').fill(name)
    await first.locator('.mark').click()
    await page.locator('#saved').click()
    assert.equal(await page.locator('article').count(), 1)
    await page.locator('#lang').selectOption('1')
    await page.locator('#list').click()
    await checkWidth()
    await screenshot('list')
    await page.reload()
    await first.waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    assert.equal(await page.locator('#gallery').getAttribute('class'), 'list')
    assert.equal(await first.locator('.mark').getAttribute('aria-pressed'), 'true')
    await page.locator('#lang').selectOption('2')
    await page.locator('#grid').click()
    await checkWidth()
    await screenshot('ja')
    await page.locator('#saved').click()
    await first.locator('.mark').click()
    await page.locator('#empty').waitFor()
    await page.locator('#clear').click()
    console.log('Passed', width, name)
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
