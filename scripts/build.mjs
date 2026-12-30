import { chromium } from 'playwright-core'
import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises'
import { owner, base, gallery, publishedDate, metadata, labelProject } from './catalog.mjs'

const notes = JSON.parse(await readFile('projects.json', 'utf8'))
const apiToken = process.env.GH_TOKEN
delete process.env.GH_TOKEN
const get = async (url, headers = {}) => {
  const r = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(18000) })
  if (!r.ok) throw new Error(url + ' returned ' + r.status)
  return r
}
async function listings() {
  const result = new Map()
  for (let page = 1; ; page++) {
    const url =
      'https://api.github.com/users/' + owner + '/repos?type=owner&sort=created&per_page=100&page=' + page
    const r = await get(url, apiToken ? { authorization: 'Bearer ' + apiToken } : {})
    const repos = await r.json()
    for (const repo of repos) if (publishedDate(repo)) result.set(repo.name, repo)
    if (repos.length < 100) break
  }
  return Array.from(result.values()).sort((a, b) => b.name.localeCompare(a.name))
}
async function capture(browser, repo, path) {
  const url = base + repo.name + '/'
  const context = await browser.newContext({
    viewport: { width: 1360, height: 924 },
    reducedMotion: 'reduce',
    locale: 'zh-TW',
    timezoneId: 'Asia/Taipei',
    serviceWorkers: 'block',
  })
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(14500)
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
    if (!resp.ok() || !page.url().startsWith(url))
      throw new Error('Unexpected Pages response ' + resp.status())
    await page.waitForFunction(
      () => document.body.innerText.trim().length > 0 || document.querySelector('canvas'),
    )
    await page.waitForLoadState('load', { timeout: 9000 }).catch(() => {})
    await page.waitForTimeout(750)
    const data = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name=description]')?.content,
      modules: document.querySelector('meta[name="dayfolio:modules"]')?.content,
    }))
    await page.screenshot({ path, type: 'jpeg', quality: 88, animations: 'disabled', timeout: 18000 })
    return metadata(repo, data, notes[repo.name])
  } finally {
    await context.close()
  }
}
async function reuse(repo, old, path) {
  if (!old || old.revision !== repo.pushed_at) return
  const live = await get(base + repo.name + '/')
  await live.body.cancel()
  const r = await get(gallery + path.slice(5))
  if (!r.headers.get('content-type')?.startsWith('image/jpeg')) return
  const data = await r.arrayBuffer()
  if (!data.byteLength || data.byteLength > 4000000) return
  await writeFile(path, new Uint8Array(data))
  return labelProject(old, notes[repo.name])
}
const repos = await listings()
const previous = await get(gallery + 'catalog.json')
  .then((r) => r.json())
  .catch(() => [])
const output = []
await rm('dist', { recursive: true, force: true })
await cp('site', 'dist', { recursive: true })
await mkdir('dist/previews', { recursive: true })
let browser
try {
  for (const repo of repos) {
    const path = 'dist/previews/' + repo.name + '.jpg'
    const old = previous.find((p) => p.name === repo.name)
    const cached = await reuse(repo, old, path).catch(() => null)
    if (cached) {
      output.push(cached)
      continue
    }
    browser ??= await chromium.launch({ channel: 'chrome', headless: true })
    try {
      output.push(await capture(browser, repo, path))
    } catch (error) {
      if (old) throw error
      console.warn('Pending website', repo.name, error.message)
    }
  }
} finally {
  await browser?.close()
}
if (!output.length) throw new Error('No live daily websites found. Previous deployment left in place.')
await writeFile('dist/catalog.json', JSON.stringify(output, null, 2) + '\n')
console.log(
  'Published candidates:',
  output.map((r) => r.name),
)
