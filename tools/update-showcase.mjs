#!/usr/bin/env node
// 仓库展示选择器：
//   - 读取「主页仓库展示清单」Issue 里的勾选状态（- [x] 仓库名）
//   - 只把勾选的仓库写进 README 的仓库区块
//   - 同步生成 SHOWCASE.md（所有候选仓库 + 当前选择）
//   - 把 Issue 正文规范化（新仓库自动出现，未勾选默认不上主页）
// 由 .github/workflows/showcase.yml 触发；也可本地运行：
//   GITHUB_TOKEN=xxx node tools/update-showcase.mjs
import fs from 'node:fs'
import path from 'node:path'

const USER = 'lucky95270'
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
const REPO = process.env.GITHUB_REPO || `${USER}/${USER}`
const README = path.join(process.cwd(), 'README.md')
const SHOWCASE = path.join(process.cwd(), 'SHOWCASE.md')
const REPOS_START = '<!-- repos:start -->'
const REPOS_END = '<!-- repos:end -->'
const TITLE = '📌 主页仓库展示清单'
const ISSUE_LINK_START = '<!-- issue-link:start -->'
const ISSUE_LINK_END = '<!-- issue-link:end -->'
const API = 'https://api.github.com'

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'lucky95270-showcase',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
}

const api = async (p, opts = {}) => {
  const res = await fetch(`${API}${p}`, { ...opts, headers: { ...headers, ...(opts.headers || {}) } })
  if (!res.ok) throw new Error(`${res.status} ${p}`)
  return res.json()
}

const date = (s) => String(s || '').slice(0, 10)

async function ownRepos () {
  const repos = []
  for (let page = 1; page <= 30; page++) {
    const batch = await api(`/users/${USER}/repos?per_page=100&page=${page}&type=owner&sort=pushed`)
    if (!batch.length) break
    repos.push(...batch.filter((r) => !r.fork))
    if (batch.length < 100) break
  }
  return repos
}

async function findIssue () {
  const list = await api(`/repos/${REPO}/issues?state=all&per_page=100`)
  return list.find((i) => i.title === TITLE && !i.pull_request) || null
}

async function createIssue (body) {
  return api(`/repos/${REPO}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: TITLE, body }),
  })
}

async function updateIssue (number, body) {
  return api(`/repos/${REPO}/issues/${number}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  })
}

function parseChecked (body) {
  const names = new Set()
  for (const line of String(body || '').split('\n')) {
    const m = line.match(/^- \[[xX]\]\s+(\S.*?)\s*$/)
    if (m) names.add(m[1].trim())
  }
  return names
}

function canonicalBody (repos, checked) {
  const lines = repos
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .map((r) => `- [${checked.has(r.name) ? 'x' : ' '}] ${r.name}`)
  return `${TITLE}

勾选你要在 [主页](https://github.com/${USER}) 展示的仓库，保存后约 1 分钟自动更新。
未勾选的仓库不会出现在主页的「我的仓库」里，但仍会列在 [SHOWCASE.md](../blob/main/SHOWCASE.md) 候选清单中。

${lines.join('\n')}
`
}

function reposBlock (repos) {
  if (!repos.length) return `${REPOS_START}\n\n_还没有勾选项目，去 [展示清单 Issue](https://github.com/${REPO}/issues) 里勾选。_\n\n${REPOS_END}`
  const lines = repos.map((r) => {
    const name = `[**${r.name}**](${r.html_url})`
    const lang = r.language ? ` \`${r.language}\`` : ''
    const stars = `[![stars](https://img.shields.io/github/stars/${r.full_name}?style=for-the-badge&color=8A2BE2&label=%E2%AD%90%20STAR)](${r.html_url})`
    const commit = `[![update](https://img.shields.io/github/last-commit/${r.full_name}?style=flat-square&color=E83E8C&label=%E6%9B%B4%E6%96%B0)](${r.html_url})`
    return `- ${name}${lang} &nbsp; ${stars} ${commit}`
  })
  return `${REPOS_START}
${lines.join('\n')}
${REPOS_END}`
}

function showcaseMarkdown (repos, checked) {
  const sorted = [...repos].sort((a, b) => {
    const ac = checked.has(a.name) ? 1 : 0
    const bc = checked.has(b.name) ? 1 : 0
    if (ac !== bc) return bc - ac
    return new Date(b.pushed_at) - new Date(a.pushed_at)
  })
  const rows = sorted.map((r) => {
    const tick = checked.has(r.name) ? '✅' : '⬜'
    const lang = r.language || '—'
    return `| ${tick} | [${r.name}](${r.html_url}) | ${lang} | ${r.stargazers_count} | ${date(r.pushed_at)} |`
  })
  return `# 主页展示候选仓库

> 勾选操作在 Issue「${TITLE}」里完成，本文件是候选清单的镜像。
> 当前展示 **${checked.size}** 个 / 共 ${repos.length} 个候选。

| 状态 | 仓库 | 语言 | ⭐ | 最近更新 |
|---:|---|---|---:|---|
${rows.join('\n')}
`
}

async function main () {
  const repos = await ownRepos()
  let issue = await findIssue()
  const checked = issue ? parseChecked(issue.body) : new Set()

  const body = canonicalBody(repos, checked)
  if (!issue) {
    issue = await createIssue(body)
  } else {
    // 只有候选仓库集合变化时才重写 Issue（避免覆盖用户刚勾选的状态）
    const issueNames = new Set([...String(issue.body || '').matchAll(/^- \[[ xX]\]\s+(\S.*?)\s*$/gm)].map((m) => m[1].trim()))
    const repoNames = new Set(repos.map((r) => r.name))
    const sameSet = issueNames.size === repoNames.size && [...repoNames].every((n) => issueNames.has(n))
    if (!sameSet) await updateIssue(issue.number, body)
  }

  const selected = repos
    .filter((r) => checked.has(r.name))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))

  let readme = fs.readFileSync(README, 'utf8')
  if (!readme.includes(REPOS_START) || !readme.includes(REPOS_END)) throw new Error('README 缺少 repos 标记')
  readme = readme.replace(new RegExp(`${REPOS_START}[\\s\\S]*?${REPOS_END}`), reposBlock(selected))
  if (readme.includes(ISSUE_LINK_START) && readme.includes(ISSUE_LINK_END)) {
    readme = readme.replace(new RegExp(`${ISSUE_LINK_START}[\\s\\S]*?${ISSUE_LINK_END}`), `${ISSUE_LINK_START}${issue.html_url}${ISSUE_LINK_END}`)
  }
  fs.writeFileSync(README, readme)
  fs.writeFileSync(SHOWCASE, showcaseMarkdown(repos, checked))

  console.log(`showcase: total=${repos.length} selected=${selected.length} (${selected.map((r) => r.name).join(', ') || 'none'}) issue=#${issue.number}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
