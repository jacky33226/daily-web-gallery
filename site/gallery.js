import { matching, moduleIndex, searchIndex } from './search.js?v=3'

const $ = (s, scope = document) => scope.querySelector(s)
const symbols = {
  modules: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-5.5 5-5.5 14 0 19 5.5-5 5.5-14 0-19Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
  grid: [3, 14]
    .flatMap((x) => [3, 14].map((y) => '<rect x="' + x + '" y="' + y + '" width="7" height="7" rx="1.4"/>'))
    .join(''),
  list: '<path d="M8.5 5H21M8.5 12H21M8.5 19H21M3 5h.7M3 12h.7M3 19h.7"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  shop: '<path d="M5 7h14l1 14H4zM9 9V6a3 3 0 0 1 6 0v3"/>',
  web: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .7a11.55 11.55 0 0 0-3.65 22.5c.58.11.79-.25.79-.56v-2.15c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.04 1.77 2.71 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.29-5.27-1.28-5.27-5.71 0-1.27.45-2.3 1.19-3.11-.12-.3-.51-1.48.11-3.07 0 0 .97-.31 3.18 1.19a11 11 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.62 1.59.23 2.77.11 3.07.74.81 1.19 1.84 1.19 3.11 0 4.44-2.71 5.41-5.28 5.7.41.36.78 1.06.78 2.15v3.18c0 .31.21.67.8.56A11.55 11.55 0 0 0 12 .7Z"/>',
}
function icon(name) {
  return (
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    symbols[name] +
    '</svg>'
  )
}
function decorate(node) {
  for (const target of node.querySelectorAll('[data-icon]')) target.innerHTML = icon(target.dataset.icon)
}
decorate(document)
decorate($('#card').content)
const strings = {
  heading: ['網站作品集', 'Web projects', 'ウェブ作品集'],
  saves: ['我的收藏', 'Saved', 'お気に入り'],
  save: ['收藏', 'Save', 'お気に入りに追加'],
  remove: ['取消收藏', 'Unsave', 'お気に入りから削除'],
  search: ['搜尋作品、模組…', 'Sites, modules…', '作品・機能を検索'],
  modules: ['功能模組', 'Modules', '機能タグ'],
  matchAll: ['可複選，須全部符合', 'Match all selected modules', '複数選択可・すべてに一致'],
  selection: ['已選 {n} 項，符合 {m} 件', '{n} selected · {m} found', '{n}件を選択・該当 {m}件'],
  clearModules: ['清除模組篩選', 'Clear module filters', '機能の絞り込みを解除'],
  removeFilter: ['取消篩選', 'Remove filter', '絞り込みを解除'],
  fewer: [
    '取消部分模組，或試試其他關鍵字。',
    'Remove a module or try another keyword.',
    '選択した機能を減らすか、別のキーワードをお試しください。',
  ],
  all: ['全部', 'All', 'すべて'],
  more: ['更多模組', 'More modules', 'もっと見る'],
  less: ['收合', 'Show less', '閉じる'],
  filter: ['依模組篩選', 'Filter by module', '機能で絞り込む'],
  grid: ['卡片檢視', 'Card view', 'カード表示'],
  list: ['清單檢視', 'List view', 'リスト表示'],
  views: ['檢視方式', 'Layout', '表示形式'],
  visit: ['開啟網站', 'Visit site', 'サイトを見る'],
  source: ['原始碼', 'Code', 'コード'],
  repo: ['目錄原始碼', 'Gallery source', 'ギャラリーのコード'],
  lang: ['語言', 'Language', '言語'],
  short: ['繁中', 'EN', '日本語'],
  shop: ['電商網站', 'E-commerce', '通販サイト'],
  web: ['網站', 'Website', 'ウェブサイト'],
  failed: [
    '無法讀取目錄，請稍後重試。',
    'Unable to load projects. Try again later.',
    '作品を読み込めません。後でお試しください。',
  ],
  local: [
    '此瀏覽器無法儲存偏好，重新整理後會重設。',
    'Preferences cannot be saved after reload.',
    '設定は再読み込み後にリセットされます。',
  ],
  empty: ['還沒有收藏', 'No saved projects yet', 'お気に入りはまだありません'],
  tip: [
    '點選作品旁的書籤，就能在這裡找到它。',
    'Select the bookmark on a project to save it here.',
    '作品のブックマークを押して追加できます。',
  ],
  none: ['找不到符合的作品', 'No matching projects', '一致する作品がありません'],
  hint: [
    '試試其他模組、作品名稱或日期。',
    'Try another module, project name or date.',
    '別の機能、作品名、日付で検索してください。',
  ],
  reset: ['查看所有作品', 'Show all projects', 'すべての作品を見る'],
  result: ['件作品', 'projects', '件の作品'],
}
const key = 'dayfolio.v1.'
const read = (k) => {
  try {
    return localStorage.getItem(key + k)
  } catch {
    return null
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(key + k, v)
  } catch {
    warn('local')
  }
}
let lang = ['0', '1', '2'].includes(read('lang')) ? Number(read('lang')) : 0
let layout = read('layout') === 'list' ? 'list' : 'grid'
const tr = (k) => strings[k][lang]
const translated = (a) => a?.[lang] ?? a?.[0] ?? ''
const query = $('#query'),
  grid = $('#gallery')
let projects = [],
  savedOnly = false,
  failed = false
const saved = new Set()
const savedKey = (p) => 'saved.' + p.name
const warn = (k) => {
  $('#error').hidden = false
  $('#error').textContent = tr(k)
}
const filters = $('#filters')
const more = $('#more')
const compact = matchMedia('(max-width: 880px)')
let modules = new Map()
let selected = []
let expanded = false

function choose(key) {
  if (!key) selected = []
  else if (selected.includes(key)) selected = selected.filter((k) => k !== key)
  else selected.push(key)
  const url = new URL(location.href)
  url.searchParams.delete('module')
  for (const module of selected) url.searchParams.append('module', module)
  history.replaceState(null, '', url)
  draw()
}

function moduleButton(key, label, count) {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.module = key
  const pressed = key ? selected.includes(key) : selected.length === 0
  button.setAttribute('aria-pressed', pressed)
  button.textContent = label
  if (count != null) {
    if (key && pressed) {
      const check = document.createElement('span')
      check.setAttribute('aria-hidden', 'true')
      check.className = 'check'
      button.prepend(check)
    }
    if (!key && !pressed) button.title = tr('clearModules')
    const number = document.createElement('small')
    number.textContent = count
    button.append(number)
  } else {
    button.setAttribute('aria-label', tr(pressed ? 'removeFilter' : 'filter') + ' · ' + label)
  }
  button.onclick = () => {
    if (count == null) expanded = false
    choose(key)
    const active =
      Array.from(filters.children).find((b) => b.dataset.module === key) || filters.firstElementChild
    active.focus({ preventScroll: true })
    if (count == null) $('#modules').scrollIntoView({ block: 'start' })
    else active.scrollIntoView({ block: 'nearest' })
  }
  return button
}

function searchScope() {
  const scope = savedOnly ? projects.filter((p) => saved.has(p.name)) : projects
  return matching(scope, [], query.value)
}

function drawModules(pool = searchScope(), matches = matching(pool, selected)) {
  const available = moduleIndex(pool)
  const counts = selected.length ? moduleIndex(matches) : available
  $('#modules').hidden = !modules.size
  $('#moduleLabel').textContent = tr('modules')
  $('#moduleHint').textContent = selected.length
    ? tr('selection').replace('{n}', selected.length).replace('{m}', matches.length)
    : tr('matchAll')
  const featured = ['購物車', '商品收藏', '客戶管理', '庫存管理', '線上預約', '報價管理', '掃碼點餐']
  const keys = [...new Set([...featured, ...modules.keys()])].filter(
    (key) => available.has(key) || selected.includes(key),
  )
  // Keep every selected module within reach, even with no results or on a narrow screen.
  const limit = Math.max(selected.length, compact.matches ? 2 : 5)
  const suggested = keys.filter((key) => !selected.includes(key) && counts.has(key))
  const collapsed = [...selected, ...suggested].slice(0, limit)
  const visible = expanded ? keys : collapsed
  more.hidden = keys.length === collapsed.length
  more.setAttribute('aria-expanded', expanded && !more.hidden)
  $('span', more).textContent = tr(expanded ? 'less' : 'more') + (expanded ? '' : ' (' + keys.length + ')')
  filters.replaceChildren(
    moduleButton('', tr('all'), pool.length),
    ...visible.map((key) => {
      const item = modules.get(key)
      return moduleButton(key, translated(item.labels), counts.get(key)?.count ?? 0)
    }),
  )
}
more.onclick = () => {
  expanded = !expanded
  drawModules()
}
compact.addEventListener('change', () => drawModules())

function card(p, index) {
  const el = $('#card').content.firstElementChild.cloneNode(true)
  const q = (s) => $(s, el)
  const url = 'https://jacky33226.github.io/' + p.name + '/'
  q('.visit').href = q('.preview').href = url
  q('.source').href = 'https://github.com/jacky33226/' + p.name
  q('.preview img').src = 'previews/' + p.name + '.jpg'
  q('.preview img').loading = index < 3 ? 'eager' : 'lazy'
  q('.visit span').textContent = tr('visit')
  q('.source span:last-child').textContent = tr('source')
  for (const a of el.querySelectorAll('.links a'))
    a.setAttribute('aria-label', a.textContent.trim() + ' · ' + p.title)
  q('h2').textContent = p.title
  q('.subtitle').textContent = translated(p.subtitle)
  q('.desc').textContent = translated(p.description)
  q('.tags').setAttribute('aria-label', tr('modules'))
  for (const [i, key] of (p.tags?.[0] || []).entries()) {
    const li = document.createElement('li')
    li.append(moduleButton(key, translated(p.tags)[i] ?? key))
    q('ul').append(li)
  }
  const kind = p.category === 'shop' ? 'shop' : 'web'
  q('.kind').innerHTML = icon(kind)
  q('.kind').append(tr(kind))
  q('time').dateTime = p.date
  q('time').textContent = p.date.replaceAll('-', '.')
  const mark = q('.mark')
  mark.dataset.name = p.name
  mark.title = tr(saved.has(p.name) ? 'remove' : 'save') + ' · ' + p.title
  mark.setAttribute('aria-label', mark.title)
  mark.setAttribute('aria-pressed', saved.has(p.name))
  mark.onclick = () => {
    if (saved.has(p.name)) saved.delete(p.name)
    else saved.add(p.name)
    write(savedKey(p), saved.has(p.name) ? '1' : '0')
    draw()
    const same = Array.from(grid.querySelectorAll('.mark')).find((b) => b.dataset.name === p.name)
    ;(same || grid.querySelector('.mark') || $('#clear')).focus({ preventScroll: true })
  }
  return el
}
function draw() {
  const pool = searchScope()
  const matches = selected.length ? matching(pool, selected) : pool
  drawModules(pool, matches)
  $('#heading').textContent = tr(savedOnly ? 'saves' : 'heading')
  $('#saved').setAttribute('aria-pressed', savedOnly)
  $('#savedCount').hidden = !saved.size
  $('#savedCount').textContent = saved.size
  $('#count').hidden = failed
  $('#count').textContent = String(matches.length).padStart(2, '0')
  $('#summary').textContent = matches.length + ' ' + tr('result')
  grid.className = layout
  grid.replaceChildren(...matches.map(card))
  for (const id of ['list', 'grid']) $('#' + id).setAttribute('aria-pressed', layout === id)
  $('#empty').hidden = failed || matches.length > 0
  const noSaves = savedOnly && !saved.size
  $('#empty h2').textContent = tr(noSaves ? 'empty' : 'none')
  $('#empty p').textContent = tr(noSaves ? 'tip' : selected.length ? 'fewer' : 'hint')
}
function localize() {
  document.documentElement.lang = ['zh-Hant', 'en', 'ja'][lang]
  document.title = 'Dayfolio · ' + tr('heading')
  $('#lang').value = lang
  $('#languageText').textContent = tr('short')
  $('#lang').setAttribute('aria-label', tr('lang') + ' · ' + tr('short'))
  $('#savedLabel').textContent = tr('saves')
  $('#saved').setAttribute('aria-label', tr('saves'))
  query.placeholder = tr('search')
  query.setAttribute('aria-label', tr('search'))
  $('.views').setAttribute('aria-label', tr('views'))
  for (const id of ['grid', 'list']) {
    $('#' + id).title = tr(id)
    $('#' + id).setAttribute('aria-label', tr(id))
  }
  $('#repoLabel').textContent = tr('repo')
  $('#clear').textContent = tr('reset')
  if (!$('#error').hidden) warn(failed ? 'failed' : 'local')
}
function refreshSaved() {
  saved.clear()
  for (const p of projects) if (read(savedKey(p)) === '1') saved.add(p.name)
}
$('#year').textContent = new Date().getFullYear()
localize()
try {
  const res = await fetch('catalog.json', { cache: 'no-cache' })
  if (!res.ok) throw Error()
  projects = (await res.json()).filter((p) => /^web-\d{8}-[a-z0-9-]+$/.test(p.name))
  for (const p of projects) p.search = searchIndex(p, strings[p.category])
  modules = moduleIndex(projects)
  const keys = new URL(location.href).searchParams.getAll('module')
  selected = [...new Set(keys.filter((key) => modules.has(key)))]
  refreshSaved()
} catch {
  failed = true
  warn('failed')
}
draw()
grid.setAttribute('aria-busy', 'false')
query.oninput = draw
$('#lang').onchange = (e) => {
  lang = Number(e.target.value)
  write('lang', lang)
  localize()
  draw()
}
for (const id of ['list', 'grid'])
  $('#' + id).onclick = () => {
    layout = id
    write('layout', layout)
    draw()
  }
$('#saved').onclick = () => {
  savedOnly = !savedOnly
  query.value = ''
  draw()
}
$('#clear').onclick = () => {
  savedOnly = false
  query.value = ''
  expanded = false
  choose('')
  query.focus()
}
window.addEventListener('storage', (e) => {
  if (!e.key || e.key.startsWith(key + 'saved.')) {
    refreshSaved()
    draw()
  }
})
window.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,select,textarea')) {
    e.preventDefault()
    query.focus()
  }
})
