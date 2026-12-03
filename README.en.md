<div align="center">
  <img src="./docs/logo.svg" width="84" height="84" alt="Fish Audio Studio Logo" />
  <h1>Fish Audio Studio · Pelagic Soundstage</h1>
  <p>
    An immersive, living-aquarium web studio for the <a href="https://fish.audio">Fish Audio</a> Text-to-Speech API
  </p>

  <p>
    <a href="./README.md">简体中文</a> · <strong>English</strong>
  </p>

  <p>
    <img alt="React 19" height="20" src="https://img.shields.io/badge/React-19-128c88?style=flat-square&logo=react&logoColor=white" />
    <img alt="Vite 6" height="20" src="https://img.shields.io/badge/Vite-6-0d6c7d?style=flat-square&logo=vite&logoColor=white" />
    <img alt="TypeScript Strict" height="20" src="https://img.shields.io/badge/TypeScript-Strict-154d69?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="Vitest" height="20" src="https://img.shields.io/badge/Tests-24%20Passed-0f8a75?style=flat-square&logo=vitest&logoColor=white" />
    <img alt="MIT License" height="20" src="https://img.shields.io/badge/License-MIT-0b4f6c?style=flat-square" />
  </p>

  <p>
    <a href="#-one-click-deploy">Deploy</a> ·
    <a href="#-highlights">Features</a> ·
    <a href="#-supported-models">Models</a> ·
    <a href="#-security--privacy">Security</a> ·
    <a href="#-local-development">Local Dev</a>
  </p>

  <p>
    <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_USERNAME%2Ffish-tts-web&project-name=fish-tts-web&repository-name=fish-tts-web">
      <img alt="Deploy with Vercel" height="32" src="https://vercel.com/button" />
    </a>
    &nbsp;
    <a href="#cloudflare-pages">
      <img alt="Deploy to Cloudflare Pages" height="32" src="https://img.shields.io/badge/Cloudflare_Pages-Ready-128c88?style=for-the-badge&logo=cloudflarepages&logoColor=white" />
    </a>
  </p>

  <br />

  <img src="./docs/preview.png" alt="Fish Audio Studio Live Interface Preview" width="100%" />
</div>

<br />

## ✨ Highlights

| Area | What makes it shine |
| :--- | :--- |
| **🌊 Sunlit Living Aquarium** | Multi-layer parallax canvas with water-surface caustics, swaying kelp silhouettes, and watercolor silk-finned koi — click anywhere in the water to spawn ripples and interact with the fish. |
| **🫧 Audio-Reactive Voice Orb** | Centerpiece glass medallion frames your active voice portrait; during playback, Web Audio `AnalyserNode` drives live concentric sound rings and fish motion in real time. |
| **🧭 Key Check & Free Detection** | Queries your wallet credit & package balance at zero cost; compact model dropdown clearly marks **FREE** vs **PRO** engines with one-click live latency probes (ms) and custom model ID support. |
| **🎙️ 3-Column Voice Gallery** | Browse Community voices (search + language filter), My Voices, local Favorites, or paste any 32-char `reference_id` — applied manual IDs are automatically saved locally as reusable cards (one-click switch, favorite, preview & remove), with zero-cost sample previews directly on each card. |
| **✍️ Color-Coded Tag Editor** | Auto-growing script dock with **4-color inline tag highlighting** (sound effects, emotions, pauses, S3 scoped tags & free-form `[natural language]` cues) and native `Ctrl+Z` undo; 9 pinned quick pills plus a stay-open **`+ More`** grouped library of 33 Fish Audio tags and one-click full-sheet expansion (`Esc` to collapse). |
| **💾 Persistent Local Audio Vault** | Browser-native **IndexedDB** automatically stores your last 30 synthesized clips (text, voice, model, custom label) across reloads for A/B replay and one-click download. |

---

## 🎯 Supported Models

| Model ID | Tier | Pricing Reference | Notes |
| :--- | :---: | :--- | :--- |
| `s3-pro-free` | **FREE** | `$0.00` (Fair Use) | **Recommended**: Flagship free developer tier with 68 languages & inline `[emotion]` / `<whisper>` tags |
| `s2.1-pro-free` | **FREE** | `$0.00` (Fair Use) | Reliable multilingual free developer tier for prototyping and daily testing |
| `s3-pro` | `PRO` | `$15 / M UTF-8 bytes` | Flagship production engine with ultra-low latency and high concurrency |
| `drama-3` | `PRO` | `$50 / M UTF-8 bytes` | Expressive narrative engine built for long-form stories and dramatic delivery |
| `s2.1-pro` / `s2-pro` | `PRO` | `$15 / M UTF-8 bytes` | Classic S2 production models; custom model IDs are also supported for future releases |

> [!TIP]
> Enable **Auto-play after synthesis** in the Audio Settings popover and pair it with `Ctrl/⌘ + Enter` and `Space` for a rapid script-tweaking workflow.

---

## 🚀 One-Click Deploy

> [!IMPORTANT]
> Fish Audio's `POST /v1/tts` endpoint does not allow direct browser CORS requests. This repository bundles zero-config same-origin edge proxies for both **Vercel** and **Cloudflare Pages** — no backend setup or environment variables required.

### Vercel (Fastest — ~1 minute)

Click **Deploy with Vercel** at the top to clone and deploy immediately. *(After pushing to your own GitHub repo, replace `YOUR_USERNAME/fish-tts-web` in the button URL with your repo path.)*

<details>
<summary>Manual Vercel import steps</summary>

1. Sign in to [Vercel](https://vercel.com/) → **Add New Project** → import this GitHub repository.
2. Keep the default Vite settings (`vercel.json` and `api/fish/[...path].ts` Edge Function are already configured).
3. Click **Deploy**.

</details>

### Cloudflare Pages

1. Push this repository to GitHub.
2. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** and choose this repo.
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy** — Cloudflare automatically wires up `functions/api/fish/[[path]].ts`.

---

## 🔒 Security & Privacy

```mermaid
flowchart LR
    Browser["Browser Client<br/>Key in LocalStorage · Audio in IndexedDB"]
    Proxy["Same-Origin Edge Proxy /api/fish/*<br/>Vercel Edge / CF Pages · Allow-List"]
    Fish["https://api.fish.audio<br/>/v1/tts · /model · /wallet/self/*"]

    Browser -- "HTTPS · Pass-Through Bearer Key" --> Proxy
    Proxy -- "Strict Allow-List · Zero Logging" --> Fish
    Fish -- "Audio Stream / JSON" --> Proxy
    Proxy --> Browser
```

- **Zero server-side key persistence**: Your Fish Audio API key stays strictly inside your browser (`localStorage` if remembered, or memory-only). Edge functions forward `Authorization` over HTTPS with zero logging or caching.
- **Strict allow-list (anti-SSRF / anti-open-relay)**: [shared/fishProxy.ts](./shared/fishProxy.ts) permits only `POST /v1/tts` (capped at `256 KB`), `GET /model`, `GET /model/:id`, `GET /wallet/self/api-credit`, and `GET /wallet/self/package`, rejecting encoded traversal (`%2e%2e`, `%2f`) and disallowed methods with `403`.
- **Hardened headers**: Applies `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `X-Frame-Options: DENY`.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :---: | :--- |
| `Ctrl + Enter` / `⌘ + Enter` | Synthesize speech from the script editor |
| `Space` | Play / pause current audio (when focus is outside inputs/buttons) |
| `Esc` | Close open drawers/popovers or collapse the expanded editor sheet |

---

## 💻 Local Development

Requirements: `Node.js 18+`

```bash
npm install       # Install dependencies
npm run dev       # Start local dev server (built-in /api/fish proxy)
npm run typecheck # Run strict TypeScript check
npm test          # Run all 24 Vitest unit tests
npm run build     # Build production bundle
```

<details>
<summary>📂 View project directory structure</summary>

```text
fish-tts-web/
├── api/fish/[...path].ts          # Vercel Edge same-origin proxy
├── functions/api/fish/[[path]].ts # Cloudflare Pages Function proxy
├── shared/fishProxy.ts            # Shared proxy core (allow-list, body cap, headers)
├── docs/                          # README visual assets (logo.svg / preview.png)
├── src/
│   ├── components/
│   │   ├── AquariumCanvas.tsx     # Multi-layer sunlit ocean & audio-reactive fish canvas
│   │   ├── VoiceMedallion.tsx     # Centerpiece floating voice orb
│   │   ├── TopBar.tsx             # Floating pill bar (model dropdown, voice, history, key)
│   │   ├── ComposerDock.tsx       # Sea-glass dock (emotion bar, expand sheet, knobs)
│   │   ├── FloatingPlayer.tsx     # Audio capsule player (Web Audio analyser + download)
│   │   ├── VoiceDrawer.tsx        # 3-column voice gallery drawer
│   │   └── HistoryDrawer.tsx      # IndexedDB persisted audio history drawer
│   ├── lib/
│   │   ├── fishApi.ts             # Fish Audio API client
│   │   ├── models.ts              # Engine catalog, free/paid evaluation & UTF-8 cost calc
│   │   ├── promptsAndTags.ts      # 33 emotion/sound tags, highlight tokenizer & sample scripts
│   │   ├── storage.ts             # LocalStorage key, favorites, saved manual IDs & preferences
│   │   └── audioVault.ts          # IndexedDB persistent local audio vault
│   └── styles/aquarium.css        # Optical sea-glass design system & responsive styles
├── vercel.json                    # Vercel build, rewrites & security headers
├── vite.config.ts                 # Vite configuration & dev proxy
└── LICENSE                        # MIT License
```

</details>

---

## 📄 License

Released under the [MIT License](./LICENSE).
