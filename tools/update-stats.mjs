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
const POSTS_START = '<!-- posts:start -->'
const POSTS_END = '<!-- posts:end -->'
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
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 3).map(([, block]) => {
      const title = (block.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]
      const link = (block.match(/<link[^>]*href="([^"]+)"/) || [])[1]
      const updated = (block.match(/<updated>([^<]+)<\/updated>/) || [])[1]
      if (!title || !link) return null
      return {
        title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(),
        link,
        date: date(updated),
      }
    }).filter(Boolean)
  } catch {
    return []
  }
}

const badge = (repo, kind) => {
  const full = repo.full_name
  const map = {
    stars: `https://img.shields.io/github/stars/${full}?style=flat-square&color=8A2BE2&label=%E2%AD%90`,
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

function postsBlock (posts) {
  if (!posts.length) return `${POSTS_START}\n暂无文章\n${POSTS_END}`
  return `${POSTS_START}
${posts.map((p) => `- [${p.title}](${p.link}) · ${p.date}`).join('\n')}
${POSTS_END}`
}

async function main () {
  const repos = await allRepos()
  const own = repos.filter((r) => !r.fork)
  const EXCLUDE = new Set(['lucky95270', 'lucky95270.github.io'])
  const top = [...own]
    .filter((r) => !r.archived && !EXCLUDE.has(r.name) && r.name.length <= 32)
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 5)
  const contributed = (await contributionRepos()).filter((r) => r && !r.nameWithOwner.startsWith(`${USER}/`))
  const posts = await latestPosts()

  let readme = fs.readFileSync(README, 'utf8')
  for (const [start, end, label] of [
    [REPOS_START, REPOS_END, 'repos'],
    [POSTS_START, POSTS_END, 'posts'],
  ]) {
    if (!readme.includes(start) || !readme.includes(end)) throw new Error(`README 缺少 ${label} 标记`)
  }
  readme = readme.replace(new RegExp(`${REPOS_START}[\\s\\S]*?${REPOS_END}`), reposBlock(top))
  readme = readme.replace(new RegExp(`${POSTS_START}[\\s\\S]*?${POSTS_END}`), postsBlock(posts))
  if (readme.includes(CONTRIB_START) && readme.includes(CONTRIB_END)) {
    readme = readme.replace(new RegExp(`${CONTRIB_START}[\\s\\S]*?${CONTRIB_END}`), contribBlock(contributed))
  }
  fs.writeFileSync(README, readme)
  console.log(`updated: own=${own.length} top=${top.map((r) => r.name).join(',')} contributed=${contributed.length} posts=${posts.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
