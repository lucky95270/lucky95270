<!-- ============================================================
     GitHub profile README — lucky95270
     English master copy. Translations: README.zh-CN.md / README.ru-RU.md
     Every image below is a remote badge or a live card. No repo-local assets.
     ============================================================ -->

<h1 align="center">lucky95270</h1>

<p align="center"><sub>AI agent engineering · cross-platform automation</sub></p>

<p align="center">
  <b>I build AI agents that act on real devices — and the open skill libraries that teach them how.</b>
</p>

<p align="center"><b>你好 · Hello · Привет</b></p>

<p align="center">
  <img src="https://img.shields.io/badge/AI%20agents-6E56CF?style=flat-square" alt="AI agents" />
  <img src="https://img.shields.io/badge/cross--platform%20automation-2F81F7?style=flat-square" alt="Cross-platform automation" />
  <img src="https://img.shields.io/badge/accessibility--first-0A7F5A?style=flat-square" alt="Accessibility-first" />
  <img src="https://img.shields.io/badge/i18n-zh%20%C2%B7%20en%20%C2%B7%20ru-8B5CF6?style=flat-square" alt="i18n: zh, en, ru" />
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-CN.md">中文</a> ·
  <a href="README.ru-RU.md">Русский</a>
</p>

```text
profile · lucky95270
├─ role      AI agent engineering · cross-platform automation
├─ build     skill-hub — one skill library, every operating surface
├─ surfaces  Android today · web and desktop next
├─ care      accessibility-first automation · i18n zh / en / ru
└─ rule      a human stays in the loop for money, identity and deletion
```

---

## Now

- 🧩 **skill-hub** — the cross-platform AI skill library. Android is supported today; web and desktop are on the roadmap.
- 🧪 **local-phone-deck** — a local DSH plugin that gathers phone control into a single deck.
- 🌍 **i18n pass** — the skill library is gaining English and Russian companion documents, skill by skill.

## What I work on

| Area | In practice |
| :--- | :--- |
| **AI agents** | Agents that read a screen, choose an action, and then prove the action worked. |
| **Cross-platform automation** | One skill library that follows the user across phone, web and desktop. |
| **Accessibility & i18n** | Text labels over coordinates, system intents over hacks, docs in more than one language. |

## Toolchain

**Languages & runtimes**

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) ![Shell](https://img.shields.io/badge/Shell-4EAA25?logo=gnubash&logoColor=white)

**Devices & system**

![Android](https://img.shields.io/badge/Android-3DDC84?logo=android&logoColor=white) ![ADB](https://img.shields.io/badge/ADB-3DDC84?logo=android&logoColor=white) ![Linux](https://img.shields.io/badge/Linux-FCC624?logo=linux&logoColor=black) ![Ubuntu](https://img.shields.io/badge/Ubuntu-E95420?logo=ubuntu&logoColor=white)

**Agents & automation**

![AI agents](https://img.shields.io/badge/AI%20agents-6E56CF?logo=openai&logoColor=white) ![Skill design](https://img.shields.io/badge/skill%20design-2F81F7) ![Accessibility](https://img.shields.io/badge/accessibility-0A7F5A)

**Docs & delivery**

![Markdown](https://img.shields.io/badge/Markdown-000000?logo=markdown&logoColor=white) ![YAML](https://img.shields.io/badge/YAML-CB171E?logo=yaml&logoColor=white) ![JSON](https://img.shields.io/badge/JSON-000000?logo=json&logoColor=white) ![Git](https://img.shields.io/badge/Git-F05032?logo=git&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)

## Featured work

| Project | One-liner | Platform | Status |
| :--- | :--- | :--- | :--- |
| [**skill-hub**](https://github.com/lucky95270/skill-hub) | Cross-platform AI skill library for real devices | Android · Web · Desktop | Android supported; web & desktop planned |
| `mobile-start` | Zero-to-operating learning path for phone control | Android | Available |
| `mobile-control` | The core loop: read screen → locate → act → verify → exit | Android | Available |
| `mobile-wechat` | Precise WeChat control: page map, identity checks, safe boundaries | Android | Available |
| `mobile-douyin` | Douyin page map, video data reading, failure recovery | Android | Available |
| `mobile-12306` | Railway 12306 booking flow that stops before payment | Android | Available |
| `mobile-apps` | System routes: maps, settings, calendar, share, clipboard | Android | Available |

> Plus 9 more: `mobile-goal` (one-sentence orchestration), `mobile-transfer`, `mobile-search`, `mobile-note`, `mobile-notify`, `mobile-file`, `mobile-delivery` (food delivery), `mobile-checkin` (attendance), `mobile-alarm`. 10 languages · star gate · one-click deploy.
| `dsh-go` | Phone control harness for DSH | Android | In use |
| `local-phone-deck` | Local DSH plugin: a control deck for phone automation | DSH (local plugin) | In use |

<sub>Platform and status mirror what each repository documents. *Planned* means designed, not shipped.</sub>

## How each skill is built

Every skill in the library follows the same beats, so an agent (or a person) can pick one up cold:

1. **Who it is for** — the reader and the situation the skill is written for.
2. **Page map** — the screens, labels and entry points that actually exist.
3. **Core workflow** — numbered actions, each with the result you should expect.
4. **Verification** — how you prove the action really happened.
5. **Failure recovery** — what to do when a screen stalls, a popup appears or the app fights back.
6. **Safety boundary** — what the skill refuses to do without a human.

## Principles

- **Read before you tap.** Find a target by its text or accessibility label first; coordinates are the last resort.
- **Prove the step.** Every action ends with a check that the screen actually changed.
- **Prefer the system route.** A native intent beats pixel hunting whenever the OS offers one.
- **Keep the human for the irreversibles.** Money, identity and deletion always end in a handoff.
- **Ship the docs with the skill.** A skill nobody can read is not finished.

## GitHub stats

<p align="center">
  <img width="48%" src="https://github-readme-stats.vercel.app/api?username=lucky95270&amp;show_icons=true&amp;theme=tokyonight&amp;hide_border=true&amp;include_all_commits=true&amp;rank_icon=github" alt="GitHub stats for lucky95270" />
  <img width="48%" src="https://github-readme-stats.vercel.app/api/top-langs/?username=lucky95270&amp;layout=compact&amp;theme=tokyonight&amp;hide_border=true&amp;langs_count=8" alt="Top languages for lucky95270" />
</p>

<p align="center">
  <img width="80%" src="https://streak-stats.demolab.com?user=lucky95270&amp;theme=tokyonight&amp;hide_border=true" alt="Commit streak for lucky95270" />
</p>

## Writing & documentation

Documentation is part of the build here, not an afterthought. Most of the public writing lives where the code lives:

- **[skill-hub](https://github.com/lucky95270/skill-hub)** — the library README and one runbook per skill.
- **This profile repository** — three language versions of this page, kept in step by hand.
- **Issue threads** — design notes, failure reports and fixes, out in the open.

To understand a skill, open its folder and read the runbook top to bottom; that is the canonical text.

## Languages

This page is maintained in three languages with the same structure in each:

- **English** — default version: [`README.md`](README.md)
- **中文** — Chinese version: [`README.zh-CN.md`](README.zh-CN.md)
- **Русский** — Russian version: [`README.ru-RU.md`](README.ru-RU.md)

Translations are reviewed whenever the page changes. Corrections and better phrasing are always welcome.

## Contact

GitHub Issues is the front door:

- 💬 **Say hello, ask anything:** [open an issue](https://github.com/lucky95270/lucky95270/issues)
- 🐞 **Skill bugs and feature requests:** [skill-hub issues](https://github.com/lucky95270/skill-hub/issues)
- 🌍 **Translation fixes:** include the file name and the sentence you would use.
- 🔐 **Security concerns:** describe the impact without publishing a working exploit.

A good report has three parts: the step that failed, the screen you saw, and what you expected instead.

---

<p align="center">
  <sub>Plain Markdown · <a href="https://shields.io">shields.io</a> · <a href="https://github.com/anuraghazra/github-readme-stats">github-readme-stats</a> · <a href="https://streak-stats.demolab.com">streak-stats</a></sub>
</p>

<p align="center"><sub>Made for people and agents who read before they click.</sub></p>
