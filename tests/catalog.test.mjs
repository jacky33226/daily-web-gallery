import test from 'node:test'
import assert from 'node:assert/strict'
import { publishedDate, metadata, owner } from '../scripts/catalog.mjs'
const repo = {
  owner: { login: owner },
  name: 'web-20261229-ridge-outdoors',
  private: false,
  has_pages: true,
  fork: false,
}
test('recognize a published daily project', () => {
  assert.equal(publishedDate(repo), '2026-12-29')
  assert.equal(publishedDate({ ...repo, name: 'web-20280229-example' }), '2028-02-29')
})
test('ignore other accounts, projects, invalid dates and unavailable repositories', () => {
  for (const change of [
    { owner: { login: 'elsewhere' } },
    { name: 'daily-web-gallery' },
    { name: 'web-20270229-example' },
    { name: 'web-20260101-../demo' },
    { name: 'web-20260717-' },
    { private: true },
    { fork: true },
    { has_pages: false },
  ])
    assert.equal(publishedDate({ ...repo, ...change }), undefined)
})
test('new sites can use their own page title and description', () => {
  const p = metadata(repo, { title: 'Site — Subtitle', description: 'First line' })
  assert.equal(p.title, 'Site')
  assert.deepEqual(p.description, ['First line'])
  assert.equal(metadata(repo, {}).title, 'Ridge Outdoors')
})
test('curated labels override automatic text', () => {
  const p = metadata(repo, { title: 'Test' }, { title: 'RIDGE', category: 'shop' })
  assert.equal(p.title, 'RIDGE')
  assert.equal(p.category, 'shop')
})
