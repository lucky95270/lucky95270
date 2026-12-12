// 生成个人主页用的自定义 SVG（横幅 / 数据面板 / 贡献曲线），明暗两套。
// 供 tools/update-stats.mjs 调用；也可本地运行：
//   node tools/make-svg.mjs
import fs from 'node:fs'
import path from 'node:path'

export const THEMES = {
  light: {
    bg1: '#FDFCF9',
    bg2: '#F1EEE6',
    glow: '#DCE6F7',
    text: '#1B2430',
    muted: '#6B7280',
    border: '#E2DED4',
    panel: '#FFFFFF',
    panelBorder: '#E6E2D9',
    accent: '#3D6FD6',
    accent2: '#9DBBF0',
    seal: '#B03A2E',
    sealText: '#FFF7F2',
  },
  dark: {
    bg1: '#0A111F',
    bg2: '#121D31',
    glow: '#1C3355',
    text: '#EAF0FA',
    muted: '#93A3B9',
    border: '#25344D',
    panel: '#0F1929',
    panelBorder: '#23324B',
    accent: '#6EA8FE',
    accent2: '#3D6FD6',
    seal: '#C0453A',
    sealText: '#FFF7F2',
  },
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const SERIF = "'Noto Serif CJK SC','Noto Serif SC','Source Han Serif SC','Songti SC','STSong',serif"
const MONO = "'JetBrains Mono','SFMono-Regular',ui-monospace,Consolas,monospace"
const SANS = "'Inter','Noto Sans CJK SC','PingFang SC','Microsoft YaHei',sans-serif"

export function banner (theme = 'light') {
  const c = THEMES[theme]
  const w = 1280
  const h = 380
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="lucky95270 · 行到水穷处，坐看云起时">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.bg1}"/>
      <stop offset="1" stop-color="${c.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.8" cy="0.18" r="0.62">
      <stop offset="0" stop-color="${c.glow}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${c.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="enso" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.accent}"/>
      <stop offset="1" stop-color="${c.accent2}" stop-opacity="0.45"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>

  <g font-family="${MONO}" fill="${c.muted}">
    <text x="72" y="86" font-size="14" letter-spacing="7">LUCKY95270</text>
    <text x="72" y="356" font-size="13" letter-spacing="3">BUILDING QUIETLY · VERIFYING LOUDLY</text>
    <text x="1208" y="356" text-anchor="end" font-size="12" letter-spacing="2">AI · REAL DEVICES · VERIFIED</text>
  </g>

  <g font-family="${SERIF}" fill="${c.text}">
    <text x="74" y="188" font-size="62" letter-spacing="8">行到水穷处</text>
    <text x="74" y="268" font-size="62" letter-spacing="8">坐看云起时</text>
  </g>
  <text x="76" y="310" font-family="${SANS}" font-size="17" fill="${c.muted}" letter-spacing="1">—— 王维《终南别业》</text>

  <line x1="72" y1="330" x2="1208" y2="330" stroke="${c.border}" stroke-width="1" opacity="0.9"/>

  <g transform="translate(1010 190)">
    <circle r="118" fill="none" stroke="url(#enso)" stroke-width="8" stroke-linecap="round" stroke-dasharray="560 181" transform="rotate(-98)" opacity="0.95"/>
    <g transform="translate(-36 -36)">
      <rect width="72" height="72" rx="10" fill="${c.seal}"/>
      <text x="36" y="49" text-anchor="middle" font-family="${SERIF}" font-size="38" fill="${c.sealText}">微</text>
    </g>
  </g>
</svg>`
}

export function stats (theme, metrics, updated) {
  const c = THEMES[theme]
  const w = 1280
  const h = 250
  const cards = metrics.slice(0, 5)
  const gap = 16
  const width = 214
  const startX = 72
  const cardY = 82
  const cardH = 132
  const body = cards
    .map((m, i) => {
      const x = startX + i * (width + gap)
      return `  <g>
    <rect x="${x}" y="${cardY}" width="${width}" height="${cardH}" rx="18" fill="${c.panel}" stroke="${c.panelBorder}"/>
    <text x="${x + 22}" y="${cardY + 40}" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${c.muted}">${esc(m.label)}</text>
    <text x="${x + 22}" y="${cardY + 92}" font-family="${MONO}" font-size="40" font-weight="700" fill="${c.text}">${esc(m.value)}</text>
    <text x="${x + 22}" y="${cardY + 114}" font-family="${SANS}" font-size="12" fill="${c.muted}">${esc(m.caption)}</text>
  </g>`
    })
    .join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="个人数据面板">
  <rect width="${w}" height="${h}" fill="none"/>
  <g font-family="${MONO}">
    <text x="72" y="48" font-size="12" letter-spacing="5" fill="${c.muted}">DATA · 每日自动刷新</text>
    <text x="1208" y="48" text-anchor="end" font-size="11" fill="${c.muted}">UPDATED ${esc(updated)}</text>
  </g>
${body}
</svg>`
}

export function sparkline (theme, weeks, total) {
  const c = THEMES[theme]
  const w = 1280
  const h = 250
  const x0 = 72
  const x1 = 1208
  const yBase = 194
  const yTop = 78
  const days = weeks.map((wk) => wk.contributionDays || []).flat()
  const counts = days.map((d) => Number(d.contributionCount) || 0)
  const max = Math.max(1, ...counts)
  const n = Math.max(1, counts.length)
  const step = (x1 - x0) / (n - 1)
  const pts = counts.map((v, i) => {
    const x = x0 + i * step
    const y = yBase - (v / max) * (yBase - yTop)
    return [x, y]
  })
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${x1.toFixed(1)},${yBase} L${x0.toFixed(1)},${yBase} Z`

  // 月份刻度
  const monthLabels = []
  let lastMonth = ''
  for (const d of days) {
    const m = String(d.date).slice(5, 7)
    if (m !== lastMonth) {
      lastMonth = m
      const idx = days.indexOf(d)
      const x = x0 + idx * step
      if (x > x0 + 8 && x < x1 - 8) {
        const label = `${Number(m)}月`
        monthLabels.push(`<text x="${x.toFixed(1)}" y="${yBase + 26}" text-anchor="middle" font-family="${SANS}" font-size="12" fill="${c.muted}">${label}</text>`)
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="近一年贡献曲线">
  <defs>
    <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.accent}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="${c.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g font-family="${MONO}">
    <text x="${x0}" y="48" font-size="12" letter-spacing="5" fill="${c.muted}">CONTRIBUTIONS · 近一年</text>
    <text x="${x1}" y="48" text-anchor="end" font-size="12" fill="${c.muted}">TOTAL ${esc(total)}</text>
  </g>
  <line x1="${x0}" y1="${yBase}" x2="${x1}" y2="${yBase}" stroke="${c.border}" stroke-width="1"/>
  <path d="${area}" fill="url(#fill)"/>
  <path d="${line}" fill="none" stroke="${c.accent}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="4" fill="${c.accent}"/>
  ${monthLabels.join('\n  ')}
</svg>`
}


export function monthly (theme, weeks, total) {
  const c = THEMES[theme]
  const w = 1280
  const h = 250
  const x0 = 72
  const x1 = 1208
  const yBase = 196
  const yTop = 84
  const days = weeks.map((wk) => wk.contributionDays || []).flat()
  const buckets = new Map()
  for (const d of days) {
    const key = String(d.date).slice(0, 7)
    buckets.set(key, (buckets.get(key) || 0) + (Number(d.contributionCount) || 0))
  }
  const keys = [...buckets.keys()].sort()
  const last = keys.slice(-12)
  const values = last.map((k) => buckets.get(k) || 0)
  const max = Math.max(1, ...values)
  const barW = 64
  const gap = (x1 - x0 - barW * values.length) / Math.max(1, values.length - 1)
  const bars = values.map((v, i) => {
    const x = x0 + i * (barW + gap)
    const bh = Math.max(2, (v / max) * (yBase - yTop))
    const y = yBase - bh
    const label = `${Number(last[i].slice(5, 7))}月`
    return `  <g>
    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="6" fill="url(#bar)"/>
    ${v > 0 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${c.muted}">${v}</text>` : ''}
    <text x="${(x + barW / 2).toFixed(1)}" y="${yBase + 26}" text-anchor="middle" font-family="${SANS}" font-size="12" fill="${c.muted}">${label}</text>
  </g>`
  }).join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="近 12 个月贡献">
  <defs>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.accent}"/>
      <stop offset="1" stop-color="${c.accent}" stop-opacity="0.35"/>
    </linearGradient>
  </defs>
  <g font-family="${MONO}">
    <text x="${x0}" y="48" font-size="12" letter-spacing="5" fill="${c.muted}">CONTRIBUTIONS · 近 12 个月</text>
    <text x="${x1}" y="48" text-anchor="end" font-size="12" fill="${c.muted}">TOTAL ${esc(total)}</text>
  </g>
  <line x1="${x0}" y1="${yBase}" x2="${x1}" y2="${yBase}" stroke="${c.border}" stroke-width="1"/>
${bars}
</svg>`
}

// 本地预览：生成示例文件到 assets/
if (process.argv[1] && process.argv[1].endsWith('make-svg.mjs')) {
  const out = path.join(process.cwd(), 'assets')
  fs.mkdirSync(out, { recursive: true })
  const metrics = [
    { label: 'REPOSITORIES', value: '1,286', caption: '公开仓库' },
    { label: 'STARS', value: '9', caption: '累计星标' },
    { label: 'FORKS', value: '5', caption: '累计复刻' },
    { label: 'DOWNLOADS', value: '54', caption: '发行下载' },
    { label: 'BLOG VIEWS', value: '2', caption: '博客访问' },
  ]
  const weeks = Array.from({ length: 53 }, (_, i) => ({
    contributionDays: Array.from({ length: 7 }, (_, j) => ({ date: `2026-01-${String((i % 28) + 1).padStart(2, '0')}`, contributionCount: (i * 7 + j) % 9 })),
  }))
  for (const t of ['light', 'dark']) {
    fs.writeFileSync(path.join(out, `banner-${t}.svg`), banner(t))
    fs.writeFileSync(path.join(out, `stats-${t}.svg`), stats(t, metrics, '2026-12-12 16:30 CST'))
    fs.writeFileSync(path.join(out, `sparkline-${t}.svg`), sparkline(t, weeks, 150))
  }
  console.log('preview svg written to assets/')
}
