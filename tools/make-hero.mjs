// 生成主页顶部「动态背景」SVG（纯装饰：流动光斑 + 漂浮粒子 + 明暗两套）。
// 不含任何文字：诗句用 Markdown 正文呈现，数据用实时徽章/卡片。
import fs from 'node:fs'
import path from 'node:path'

const THEMES = {
  light: {
    bg1: '#FDFCF9',
    bg2: '#EEF2FA',
    glow1: '#BFD3F5',
    glow2: '#F2D9B8',
    glow3: '#C9E6DC',
    dust: '#3D6FD6',
    grid: '#1B2430',
  },
  dark: {
    bg1: '#070C16',
    bg2: '#0E1A2E',
    glow1: '#2B5AA8',
    glow2: '#5B3E8C',
    glow3: '#1F6F6B',
    dust: '#8FB8FF',
    grid: '#EAF0FA',
  },
}

function rnd (seed) {
  // 固定种子的伪随机，保证每次生成一致
  let x = seed
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648
    return x / 2147483648
  }
}

export function hero (theme = 'light', width = 1280, height = 280) {
  const c = THEMES[theme]
  const r = rnd(42)
  const dust = Array.from({ length: 26 }, () => {
    const x = (r() * width).toFixed(1)
    const y = (r() * height).toFixed(1)
    const rr = (0.8 + r() * 2.2).toFixed(2)
    const dur = (7 + r() * 10).toFixed(1)
    const up = (-8 - r() * 18).toFixed(1)
    return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${c.dust}" opacity="${(0.15 + r() * 0.45).toFixed(2)}">
    <animate attributeName="cy" values="${y};${(Number(y) + Number(up)).toFixed(1)};${y}" dur="${dur}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.12;0.65;0.12" dur="${dur}s" repeatCount="indefinite"/>
  </circle>`
  }).join('\n  ')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="动态背景">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.bg1}">
        <animate attributeName="stop-color" values="${c.bg1};${c.bg2};${c.bg1}" dur="18s" repeatCount="indefinite"/>
      </stop>
      <stop offset="1" stop-color="${c.bg2}">
        <animate attributeName="stop-color" values="${c.bg2};${c.bg1};${c.bg2}" dur="18s" repeatCount="indefinite"/>
      </stop>
    </linearGradient>
    <radialGradient id="g1" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${c.glow1}" stop-opacity="0.75"/>
      <stop offset="1" stop-color="${c.glow1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${c.glow2}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${c.glow2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g3" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${c.glow3}" stop-opacity="0.6"/>
      <stop offset="1" stop-color="${c.glow3}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="46"/>
    </filter>
    <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M64 0H0V64" fill="none" stroke="${c.grid}" stroke-width="1" opacity="0.05"/>
    </pattern>
    <mask id="fade">
      <linearGradient id="fadeGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stop-color="#fff" stop-opacity="1"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <rect width="${width}" height="${height}" fill="url(#fadeGrad)"/>
    </mask>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#sky)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)" mask="url(#fade)"/>

  <g filter="url(#soft)">
    <ellipse cx="240" cy="150" rx="240" ry="150" fill="url(#g1)">
      <animateTransform attributeName="transform" type="translate" values="0 0; 70 -26; 0 0" dur="21s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="760" cy="80" rx="260" ry="140" fill="url(#g2)">
      <animateTransform attributeName="transform" type="translate" values="0 0; -90 24; 0 0" dur="25s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="1080" cy="210" rx="260" ry="150" fill="url(#g3)">
      <animateTransform attributeName="transform" type="translate" values="0 0; -40 -20; 0 0" dur="17s" repeatCount="indefinite"/>
    </ellipse>
  </g>

  <g opacity="0.9">
  ${dust}
  </g>
</svg>`
}

if (process.argv[1] && process.argv[1].endsWith('make-hero.mjs')) {
  const out = path.join(process.cwd(), 'assets')
  fs.mkdirSync(out, { recursive: true })
  for (const t of ['light', 'dark']) {
    fs.writeFileSync(path.join(out, `hero-${t}.svg`), hero(t))
  }
  console.log('hero svg written')
}
