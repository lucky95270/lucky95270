#!/usr/bin/env node
// 刷新个人主页：数据面板 SVG、贡献曲线 SVG、Top5 仓库表、最近文章。
// 由 .github/workflows/profile.yml 定时运行，也可本地手动运行：
//   GITHUB_TOKEN=xxx node tools/update-stats.mjs
import fs from 'node:fs'
import path from 'node:path'

const USER = 'lucky95270'
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
const ROOT = process.cwd()
const README = path.join(ROOT, 'README.md')
const ASSETS = path.join(ROOT, 'assets')
const START = '<!-- stats:start -->'
const END = '<!-- stats:end -->'
const TOP5_START = '<!-- top5:start -->'
const TOP5_END = '<!-- top5:end -->'
const POSTS_START = '<!-- posts:start -->'
const POSTS_END = '<!-- posts:end -->'
const BLOG_FEED = 'https://lucky95270.github.io/feed.xml'
const UPDATED_START = '<!-- updated:start -->'
const UPDATED_END = '<!-- updated:end -->'
const API = 'https://api.github.com'
const GRAPHQL = 'https://api.github.com/graphql'

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'lucky95270-profile-stats',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const fmt = (n) => Number(n || 0).toLocaleString('en-US')
const date = (s) => String(s || '').slice(0, 10)

async function api (p, retries = 2) {
  const res = await fetch(`${API}${p}`, { headers })
  if (res.status === 403 || res.status === 429) {
    if (retries > 0) {
      await sleep(3000)
      return api(p, retries - 1)
    }
    throw new Error(`rate limited: ${p}`)
  }
  if (!res.ok) throw new Error(`${res.status} ${p}`)
  return res.json()
}

async function allRepos () {
  const repos = []
  for (let page = 1; page <= 30; page++) {
    const batch = await api(`/users/${USER}/repos?per_page=100&page=${page}&sort=pushed&type=owner`)
    repos.push(...batch)
    if (batch.length < 100) break
  }
  return repos
}

async function releaseDownloads (repos) {
  const candidates = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 60)
  let total = 0
  for (const r of candidates) {
    try {
      const releases = await api(`/repos/${r.full_name}/releases?per_page=100`)
      for (const rel of releases) for (const a of rel.assets || []) total += a.download_count || 0
    } catch {}
  }
  return total
}

async function blogViews () {
  try {
    const res = await fetch('https://abacus.jasoncameron.dev/get/lucky95270/blog')
    if (!res.ok) return 0
    const data = await res.json()
    return Number(data.value) || 0
  } catch {
    return 0
  }
}

async function contributions () {
  if (!TOKEN) return { weeks: [], total: 0 }
  const res = await fetch(GRAPHQL, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
      variables: { login: USER },
    }),
  })
  if (!res.ok) throw new Error(`graphql ${res.status}`)
  const data = await res.json()
  const cal = data.data?.user?.contributionsCollection?.contributionCalendar
  return { weeks: cal?.weeks || [], total: cal?.totalContributions || 0 }
}

async function latestPosts () {
  try {
    const res = await fetch(BLOG_FEED, { headers: { 'User-Agent': 'profile-stats' } })
    if (!res.ok) return []
    const xml = await res.text()
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 3)
    return entries
      .map(([, block]) => {
        const title = (block.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]
        const link = (block.match(/<link[^>]*href="([^"]+)"/) || [])[1]
        const updated = (block.match(/<updated>([^<]+)<\/updated>/) || [])[1]
        if (!title || !link) return null
        return { title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(), link, date: date(updated) }
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

function statsBlock ({ repos, stars, forks, downloads, views, posts }) {
  return `${START}
<div align="center">

🧩 **${fmt(repos)}** 仓库 &nbsp;·&nbsp; ⭐ **${fmt(stars)}** Stars &nbsp;·&nbsp; 🍴 **${fmt(forks)}** Forks &nbsp;·&nbsp; ⬇️ **${fmt(downloads)}** 下载 &nbsp;·&nbsp; 👀 **${fmt(views)}** 博客访问 &nbsp;·&nbsp; 📝 **${fmt(posts)}** 文章

</div>
${END}`
}

function top5Block (top) {
  const rows = top
    .map((r) => `| [${r.name}](${r.html_url}) | ${r.language || '—'} | ${fmt(r.stargazers_count)} | ${fmt(r.forks_count)} | ${date(r.pushed_at)} |`)
    .join('\n')
  return `${TOP5_START}
| 仓库 | 语言 | ⭐ | 🍴 | 最近更新 |
|---|---|---:|---:|---|
${rows}
${TOP5_END}`
}

function postsBlock (posts) {
  if (!posts.length) return `${POSTS_START}\n暂无文章\n${POSTS_END}`
  return `${POSTS_START}
${posts.map((p) => `- [${p.title}](${p.link}) · ${p.date}`).join('\n')}
${POSTS_END}`
}

async function main () {
  const user = await api(`/users/${USER}`)
  const repos = await allRepos()
  const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0)
  const forks = repos.reduce((s, r) => s + (r.forks_count || 0), 0)
  const top = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 5)
  const downloads = await releaseDownloads(repos)
  const views = await blogViews()
  const { weeks, total } = await contributions()
  const posts = await latestPosts()

  const updated = new Date().toLocaleDateString('sv-SE')
  let readme = fs.readFileSync(README, 'utf8')
  if (!readme.includes(START) || !readme.includes(END)) throw new Error('README 缺少 stats 标记')
  if (!readme.includes(POSTS_START) || !readme.includes(POSTS_END)) throw new Error('README 缺少 posts 标记')
  readme = readme.replace(new RegExp(`${START}[\\s\\S]*?${END}`), statsBlock({ repos: user.public_repos, stars, forks, downloads, views, posts: posts.length }))
  if (!readme.includes(TOP5_START) || !readme.includes(TOP5_END)) throw new Error('README 缺少 top5 标记')
  readme = readme.replace(new RegExp(`${TOP5_START}[\\s\\S]*?${TOP5_END}`), top5Block(top))
  readme = readme.replace(new RegExp(`${POSTS_START}[\\s\\S]*?${POSTS_END}`), postsBlock(posts))
  if (!readme.includes(UPDATED_START) || !readme.includes(UPDATED_END)) throw new Error('README 缺少 updated 标记')
  readme = readme.replace(new RegExp(`${UPDATED_START}[\\s\\S]*?${UPDATED_END}`), `${UPDATED_START}${updated}${UPDATED_END}`)
  fs.writeFileSync(README, readme)
  console.log(`updated: repos=${user.public_repos} stars=${stars} forks=${forks} downloads=${downloads} blogViews=${views} contributions=${total} posts=${posts.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
