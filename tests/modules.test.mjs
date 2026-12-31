import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { labelProject, metadata } from '../scripts/catalog.mjs'
import { matching, moduleIndex, searchIndex } from '../site/search.js'

const notes = JSON.parse(readFileSync('projects.json', 'utf8'))
const projects = Object.entries(notes)
  .filter(([name]) => name.slice(4, 12) <= '20261230')
  .map(([name, fields]) => {
    const p = labelProject({ name, date: name.slice(4, 12) }, fields)
    return { ...p, search: searchIndex(p) }
  })
const titles = (query, selected = '') =>
  matching(projects, selected, query)
    .map((p) => p.title)
    .sort()

test('curated modules stay distinct, translated and searchable on cached previews', () => {
  for (const p of projects) {
    assert(p.modules.length > 0)
    assert.deepEqual(p.tags[0], p.modules)
    assert.equal(p.tags.length, 3)
    for (const row of p.tags) {
      assert.equal(row.length, p.modules.length)
      for (const label of row) assert(titles(label).includes(p.title))
    }
    assert(
      p.tags[1].every((s) => /[A-Za-z]/.test(s)),
      p.title,
    )
  }
  const old = { tags: [['old']], aliases: ['outdated'], title: 'example' }
  const updated = labelProject(old, { modules: ['購物車', '購物車'] })
  assert.deepEqual(updated.tags[0], ['購物車'])
  assert(!updated.aliases.includes('outdated'))
})

test('cross-language synonyms, multiple terms and exact module selection', () => {
  const carts = ['RIDGE', '麴日食堂']
  for (const q of ['購物車', '#購物袋', '购物车', 'ショッピングカート', 'Ｓｈｏｐｐｉｎｇ Cart']) {
    assert.deepEqual(titles(q), carts)
  }
  assert.deepEqual(titles('購物車 行前清單'), ['RIDGE'])
  assert.deepEqual(titles('CSV匯出'), ['FormQuote', 'Orbit CRM', 'Stockroom'])
  assert.deepEqual(titles('stockroom', 'CSV 匯出'), ['Stockroom'])
  assert.deepEqual(titles('會員管理'), [])
  assert.deepEqual(titles('', '客戶管理'), ['Orbit CRM'])
  assert.deepEqual(titles('掃碼', '購物車'), ['麴日食堂'])
  assert.equal(moduleIndex(projects).get('購物車').count, 2)
  assert(!moduleIndex(projects).has('會員管理'))
})

test('every selected module must be present, independently of text search', () => {
  const pair = ['購物車', '商品收藏']
  assert.deepEqual(titles('', []), titles(''))
  assert.deepEqual(titles('', ['購物車']), ['RIDGE', '麴日食堂'])
  assert.deepEqual(titles('', pair), ['RIDGE'])
  assert.deepEqual(titles('shopping bag', [...pair].reverse()), ['RIDGE'])
  assert.deepEqual(titles('掃碼', pair), [])
  assert.deepEqual(titles('', [...pair, '行前清單']), ['RIDGE'])
  assert.deepEqual(titles('', ['購物車', '庫存管理']), [])
  assert.deepEqual(titles('', ['購物車', '掃碼點餐']), ['麴日食堂'])
  assert.deepEqual(titles('', ['購物車', '商品']), [])
  assert.deepEqual(titles('', ['報價管理', 'CSV 匯出']), ['FormQuote', 'Orbit CRM'])
  assert.equal(moduleIndex(matching(projects, pair)).get('購物車').count, 1)
})

test('new pages declare modules explicitly, including previously unknown ones', () => {
  const repo = { name: 'web-20270107-example' }
  const p = metadata(repo, { modules: '會員管理，會員管理, 課程管理|Course management|講座管理|課程維護' })
  assert.deepEqual(p.tags, [
    ['會員管理', '課程管理'],
    ['Member management', 'Course management'],
    ['会員管理', '講座管理'],
  ])
  assert(searchIndex(p).includes('課程維護'))
  const untagged = metadata(repo, { description: '沒有會員管理' })
  assert.equal(moduleIndex([untagged]).size, 0)
  assert.deepEqual(matching([untagged], '會員管理', ''), [])
})
