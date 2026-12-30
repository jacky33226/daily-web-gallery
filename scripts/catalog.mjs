import { moduleFields } from './modules.mjs'

export const owner = 'jacky33226'
export const base = 'https://' + owner + '.github.io/'
export const gallery = base + 'daily-web-gallery/'
export function publishedDate(repo) {
  if (repo.owner?.login !== owner || repo.private !== false || repo.fork || !repo.has_pages) return
  const match = /^web-(\d{4})(\d{2})(\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(repo.name)
  if (!match) return
  const date = match.slice(1, 4).join('-')
  const value = new Date(date)
  if (Number.isFinite(+value) && value.toISOString().slice(0, 10) === date) return date
}
// Apply the same module dictionary when the thumbnail comes from a previous build.
export function labelProject(project, notes) {
  const entry = { ...project, ...notes }
  return { ...entry, ...moduleFields(entry.modules) }
}
export function metadata(repo, page, notes) {
  const fallback = repo.name
    .slice(13)
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join(' ')
  const [title, ...extra] = (page.title || fallback).split(/\s+[—–|｜-]\s+/)
  const description = page.description || repo.description || extra.join(' ') || ''
  return labelProject(
    {
      name: repo.name,
      date: publishedDate(repo),
      revision: repo.pushed_at,
      title: title.trim().slice(0, 80),
      category: 'web',
      description: [description.slice(0, 180)],
      modules: page.modules
        ?.split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean),
    },
    notes,
  )
}
