#!/usr/bin/env node
// 刷新个人主页的数据区块（项目数 / Stars / Forks / 下载量 / 最活跃的 5 个仓库）。
// 由 .github/workflows/profile.yml 定时运行，也可本地手动运行：
//   GITHUB_TOKEN=ghp_xxx node tools/update-stats.mjs
import fs from 'node:fs'
import path from 'node:path'

const USER = 'lucky95270'
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
const ROOT = process.cwd()
const README = path.join(ROOT, 'README.md')
const START = '<!-- stats:start -->'
const END = '<!-- stats:end -->'
const API = 'https://api.github.com'

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'lucky95270-profile-stats',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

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
  // 只统计 star 数最高的若干仓库（含 releases 的），控制 API 用量
  const candidates = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 60)
  let total = 0
  let counted = 0
  for (const r of candidates) {
    try {
      const releases = await api(`/repos/${r.full_name}/releases?per_page=100`)
      for (const rel of releases) for (const a of rel.assets || []) total += a.download_count || 0
      counted++
    } catch {
      // 忽略单个仓库失败
    }
  }
  return { total, counted }
}

async function blogViews () {
  try {
    const res = await fetch('https://abacus.jasoncameron.dev/get/lucky95270/blog')
    if (!res.ok) return null
    const data = await res.json()
    return Number(data.value) || 0
  } catch {
    return null
  }
}

const fmt = (n) => Number(n || 0).toLocaleString('en-US')
const date = (s) => String(s || '').slice(0, 10)

function block ({ repos, stars, forks, downloads, top }) {
  const rows = top.map((r) => `| [${r.name}](${r.html_url}) | ${r.language || '—'} | ${fmt(r.stargazers_count)} | ${fmt(r.forks_count)} | ${date(r.pushed_at)} |`).join('\n')
  return `${START}
<div align="center">

| 项目数 | ⭐ Stars | 🍴 Forks | ⬇ 下载 |
|:---:|:---:|:---:|:---:|
| **${fmt(repos)}** | **${fmt(stars)}** | **${fmt(forks)}** | **${fmt(downloads)}** |

**最活跃的 5 个仓库**（按最近更新排序）

| 仓库 | 语言 | ⭐ | 🍴 | 最近更新 |
|---|---|---:|---:|---|
${rows}

<sub>数据由 GitHub Actions 每日自动刷新</sub>

</div>
${END}`
}

async function main () {
  const user = await api(`/users/${USER}`)
  const repos = await allRepos()
  const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0)
  const forks = repos.reduce((s, r) => s + (r.forks_count || 0), 0)
  const top = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 5)
  const { total: downloads } = await releaseDownloads(repos)
  const views = await blogViews()

  const content = block({ repos: user.public_repos || repos.length, stars, forks, downloads, top })
  let readme = fs.readFileSync(README, 'utf8')
  if (!readme.includes(START) || !readme.includes(END)) {
    throw new Error('README.md 缺少 stats 标记')
  }
  readme = readme.replace(new RegExp(`${START}[\\s\\S]*?${END}`), content)
  fs.writeFileSync(README, readme)
  console.log(`updated: repos=${user.public_repos} stars=${stars} forks=${forks} downloads=${downloads} blogViews=${views}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
