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
        await page.evaluate((w) => document.documentElement.scrollWidth <= w, width),
        true,
        'Overflow at ' + width,
      )
    const screenshot = async (label) => {
      if (shots) await readyImage()
      if (shots) await page.screenshot({ path: shots + '/' + width + label + '.png', fullPage: true })
    }
    await checkWidth()
    await screenshot('grid')
    const catalog = await page.locator('article').count()
    const carts = page.locator('article .tags [data-module="購物車"]')
    const cartCount = await carts.count()
    // Derive the expected intersection from the unfiltered cards as the gallery grows.
    const results = () => page.locator('article h2').allTextContents()
    const expected = await page
      .locator('article:has(.tags [data-module="購物車"]):has(.tags [data-module="商品收藏"]) h2')
      .allTextContents()
    assert(expected.includes('RIDGE'))
    const missing = await page.locator('article:has(.tags:empty) h2').allTextContents()
    if (missing.length && width === 1440) console.warn('Missing module tags', missing)
    assert(cartCount >= 2)
    const filter = page.locator('#filters [data-module="購物車"]')
    await filter.click()
    assert.equal(await page.locator('article').count(), cartCount)
    assert.equal(new URL(page.url()).searchParams.get('module'), '購物車')
    await page.locator('#query').fill('web-20261229-ridge-outdoors')
    assert.equal(await page.locator('article').count(), 1)
    assert.equal(await first.locator('h2').innerText(), 'RIDGE')
    assert.equal(await filter.locator('small').innerText(), '1')
    await page.locator('#query').fill('')
    const selected = () => new URL(page.url()).searchParams.getAll('module')
    const favorites = page.locator('#filters [data-module="商品收藏"]')
    const all = page.locator('#filters [data-module=""]')
    const pair = ['購物車', '商品收藏']
    assert.equal(await favorites.locator('small').innerText(), String(expected.length))
    await favorites.click()
    assert.deepEqual(selected(), pair)
    assert.deepEqual(await results(), expected)
    assert.equal(await filter.locator('small').innerText(), String(expected.length))
    assert.equal(await page.locator('article .tags [aria-pressed="true"]').count(), 2 * expected.length)
    await checkWidth()
    await screenshot('pair')
    await page.locator('#more').click()
    const unavailable = page.locator('#filters button:has(small:text-is("0"))').first()
    const thirdKey = await unavailable.getAttribute('data-module')
    await unavailable.click()
    await page.locator('#empty').waitFor()
    assert.equal(await page.locator('#filters [aria-pressed="true"]').count(), 3)
    await page.locator('#more').click()
    const third = page.locator(`#filters [data-module="${thirdKey}"]`)
    assert(await third.isVisible())
    await third.press('Space')
    assert.deepEqual(selected(), pair)
    await page.locator('#query').fill('web-20261230-koji')
    await page.locator('#empty').waitFor()
    await page.locator('#query').fill('')
    await first.locator('.mark').click()
    await page.locator('#saved').click()
    assert.deepEqual(await results(), expected.slice(0, 1))
    await page.locator('#saved').click()
    await first.locator('.mark').click()
    await page.locator('#list').click()
    await page.locator('#lang').selectOption('1')
    assert.match(await filter.innerText(), /Shopping cart/)
    assert.match(await favorites.innerText(), /Favorites/)
    assert(await carts.first().isVisible())
    await page.reload()
    await first.waitFor()
    assert.deepEqual(selected(), pair)
    assert.deepEqual(await results(), expected)
    await first.locator('.tags [data-module="商品收藏"]').click()
    assert.deepEqual(selected(), ['購物車'])
    assert.equal(await page.locator('article').count(), cartCount)
    await page.locator('#more').click()
    await checkWidth()
    await screenshot('modules')
    await page.locator('#lang').selectOption('2')
    await checkWidth()
    await page.locator('#more').click()
    await carts.first().click()
    assert.equal(await page.locator('article').count(), catalog)
    await page.locator('article .tags [data-module="商品收藏"]').first().click()
    await carts.first().click()
    assert.deepEqual(selected(), ['商品收藏', '購物車'])
    await all.click()
    assert.deepEqual(selected(), [])
    assert.equal(await page.locator('article').count(), catalog)
    await page.locator('#query').fill('購物袋')
    assert.equal(await page.locator('article').count(), cartCount)
    await page.locator('#query').fill('CSV匯出')
    assert((await page.locator('article').count()) >= 2)
    await page.locator('article .tags [data-module="CSV 匯出"]').first().click()
    await page.locator('#query').fill('no-example-xz001')
    await page.locator('#clear').click()
    assert(!new URL(page.url()).searchParams.has('module'))
    await page.locator('#grid').click()
    await page.locator('#lang').selectOption('0')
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
    assert.equal(await page.locator('#filters [data-module=""] small').innerText(), '1')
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
