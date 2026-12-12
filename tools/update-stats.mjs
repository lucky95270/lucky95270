#!/usr/bin/env node
// 刷新个人主页：我的仓库（本人原创）、参与开发的仓库、最近写作。
// 数据本身尽量用实时徽章；这里只更新仓库清单与文章列表。
// 由 .github/workflows/profile.yml 定时运行，也可本地手动运行：
//   GITHUB_TOKEN=xxx node tools/update-stats.mjs
import fs from 'node:fs'
import path from 'node:path'

const USER = 'lucky95270'
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
const README = path.join(process.cwd(), 'README.md')
const REPOS_START = '<!-- repos:start -->'
const REPOS_END = '<!-- repos:end -->'
const CONTRIB_START = '<!-- contrib:start -->'
const CONTRIB_END = '<!-- contrib:end -->'
const BLOG_START = '<!-- blog:start -->'
const BLOG_END = '<!-- blog:end -->'
const BLOG_FEED = 'https://lucky95270.github.io/feed.xml'
const API = 'https://api.github.com'
const GRAPHQL = 'https://api.github.com/graphql'

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'lucky95270-profile-stats',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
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

async function contributionRepos () {
  if (!TOKEN) return []
  const res = await fetch(GRAPHQL, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query($login:String!){user(login:$login){contributionsCollection{commitContributionsByRepository(maxRepositories:12){repository{nameWithOwner url isFork}}}}}`,
      variables: { login: USER },
    }),
  })
  if (!res.ok) return []
  const data = await res.json()
  return (data.data?.user?.contributionsCollection?.commitContributionsByRepository || []).map((x) => x.repository)
}

async function latestPosts () {
  try {
    const res = await fetch(BLOG_FEED, { headers: { 'User-Agent': 'profile-stats' } })
    if (!res.ok) return []
    const xml = await res.text()
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 20).map(([, block]) => {
      const title = (block.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]
      const link = (block.match(/<link[^>]*href="([^"]+)"/) || [])[1]
      const updated = (block.match(/<updated>([^<]+)<\/updated>/) || [])[1]
      const cats = [...block.matchAll(/<category term="([^"]+)"/g)].map((m) => m[1])
      if (!title || !link) return null
      return {
        title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(),
        link,
        date: date(updated),
        cats: cats.length ? cats : ['未分类'],
      }
    }).filter(Boolean)
  } catch {
    return []
  }
}

const badge = (repo, kind) => {
  const full = repo.full_name
  const map = {
    stars: `https://img.shields.io/github/stars/${full}?style=social`,
    forks: `https://img.shields.io/github/forks/${full}?style=flat-square&color=2EC4B6&label=%F0%9F%8D%B4`,
    commit: `https://img.shields.io/github/last-commit/${full}?style=flat-square&color=E83E8C&label=%E6%9B%B4%E6%96%B0`,
  }
  return map[kind]
}

function reposBlock (repos) {
  if (!repos.length) return `${REPOS_START}\n暂无\n${REPOS_END}`
  const lines = repos.map((r) => {
    const name = `[**${r.name}**](${r.html_url})`
    const lang = r.language ? ` \`${r.language}\`` : ''
    const badges = `[![stars](${badge(r, 'stars')})](${r.html_url}) [![update](${badge(r, 'commit')})](${r.html_url})`
    return `- ${name}${lang} &nbsp; ${badges}`
  })
  return `${REPOS_START}
${lines.join('\n')}
${REPOS_END}`
}

function contribBlock (repos) {
  const list = repos.filter(Boolean)
  if (!list.length) return `${CONTRIB_START}\n\n_暂无外部贡献，欢迎来 [blog](https://lucky95270.github.io) 逛逛。_\n\n${CONTRIB_END}`
  const lines = list.map((r) => `- [${r.nameWithOwner}](${r.url})${r.isFork ? ' `fork`' : ''}`)
  return `${CONTRIB_START}
${lines.join('\n')}
${CONTRIB_END}`
}

function blogBlock (posts) {
  const BLOG_URL = 'https://lucky95270.github.io'
  if (!posts.length) return `${BLOG_START}\n\n暂无文章\n\n${BLOG_END}`
  let order = { typeOrder: [], pinned: [], typeLabels: {} }
  try {
    order = { ...order, ...JSON.parse(fs.readFileSync(path.join(process.cwd(), 'blog-order.json'), 'utf8')) }
  } catch {}
  const typeIndex = (p) => {
    const i = (order.typeOrder || []).indexOf(p.cats[0])
    return i < 0 ? 999 : i
  }
  const pinIndex = (p) => {
    const i = (order.pinned || []).indexOf(p.title)
    return i < 0 ? 999 : i
  }
  const sorted = [...posts].sort((a, b) => {
    const pa = pinIndex(a) - pinIndex(b)
    if (pa !== 0) return pa
    const ta = typeIndex(a) - typeIndex(b)
    if (ta !== 0) return ta
    return String(b.date).localeCompare(String(a.date))
  })
  const addr = `[![博客地址](https://img.shields.io/badge/%F0%9F%8C%90-%E5%8D%9A%E5%AE%A2%E5%9C%B0%E5%9D%80-8A2BE2?style=flat-square)](${BLOG_URL})`
  const rows = sorted.map((p) => {
    const cats = p.cats.map((c) => order.typeLabels?.[c] || `\`${c}\``).join(' · ')
    return `| ${addr} | ${cats} | [${p.title}](${p.link}) |`
  })
  return `${BLOG_START}
| 博客地址 | 作品类型 | 主题 |
|---|---|---|
${rows.join('\n')}
${BLOG_END}`
}

async function main () {
  const posts = await latestPosts()
  let readme = fs.readFileSync(README, 'utf8')
  if (!readme.includes(BLOG_START) || !readme.includes(BLOG_END)) throw new Error('README 缺少 blog 标记')
  readme = readme.replace(new RegExp(`${BLOG_START}[\\s\\S]*?${BLOG_END}`), blogBlock(posts))
  fs.writeFileSync(README, readme)
  console.log(`blog updated: ${posts.length} posts`)
}
main().catch((err) => {
  console.error(err)
  process.exit(1)
})
