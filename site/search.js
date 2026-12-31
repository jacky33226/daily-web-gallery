// The first locale is the stable key across translated cards and shared links.
export function moduleIndex(projects) {
  const index = new Map()
  for (const p of projects) {
    for (const key of new Set(p.tags?.[0])) {
      if (!index.has(key)) {
        const i = p.tags[0].indexOf(key)
        index.set(key, { key, labels: p.tags.map((row) => row[i]), count: 0 })
      }
      index.get(key).count++
    }
  }
  return index
}

const normalize = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.\/,，、#-]+/g, ' ')
    .trim()

export function searchIndex(p, category) {
  const fields = [p.title, p.name, p.date, p.subtitle, p.description, p.tags, p.aliases, category]
  const words = fields.flat(2).filter(Boolean).map(normalize)
  return [...words, ...words.map((s) => s.replace(/\s+/g, ''))].join(' ')
}

export function matching(projects, selected = [], query = '') {
  // Older gallery pages pass a single key, or an empty string for All.
  const required = Array.isArray(selected) ? selected : [selected].filter(Boolean)
  const words = normalize(query).split(/\s+/)
  return projects.filter(
    (p) => required.every((key) => p.tags?.[0]?.includes(key)) && words.every((w) => p.search.includes(w)),
  )
}
