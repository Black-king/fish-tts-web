# Fish Audio Studio · Pelagic Soundstage

[简体中文](./README.md) | English

> An immersive, living-aquarium web studio for the [Fish Audio](https://fish.audio) Text-to-Speech API.  
> Sunlit parallax ocean canvas · Free & paid model detection · 3-column voice gallery · Real-time audio-reactive sound rings · Offline IndexedDB audio vault · Zero-config Vercel & Cloudflare Pages edge proxy.

<p>
  <img alt="React 19" height="20" src="https://img.shields.io/badge/React-19-128c88?style=flat-square" />
  <img alt="Vite 6" height="20" src="https://img.shields.io/badge/Vite-6-0d6c7d?style=flat-square" />
  <img alt="TypeScript Strict" height="20" src="https://img.shields.io/badge/TypeScript-Strict-154d69?style=flat-square" />
  <img alt="MIT License" height="20" src="https://img.shields.io/badge/License-MIT-0f8a75?style=flat-square" />
</p>

---

## One-Click Deploy

Because Fish Audio's synthesis endpoint (`POST /v1/tts`) does not allow direct cross-origin browser requests (CORS), this project includes lightweight same-origin edge proxies out of the box. **No separate backend server or environment variables are required** — users simply enter their own Fish Audio API key in the browser.

### Option 1: Deploy with Vercel (Fastest — ~1 minute)

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_USERNAME%2Ffish-tts-web&project-name=fish-tts-web&repository-name=fish-tts-web">
    <img alt="Deploy with Vercel" height="32" src="https://vercel.com/button" />
  </a>
</p>

> 💡 **Tip**: After pushing to your own GitHub repository, replace `YOUR_USERNAME/fish-tts-web` in the button link above with your own repository path so anyone can clone and deploy in one click.

Manual import steps:
1. Sign in to [Vercel](https://vercel.com/) → **Add New Project** → import this GitHub repository.
2. Keep the default Vite settings (`vercel.json` and `api/fish/[...path].ts` Edge Function are pre-configured) and click **Deploy**.

### Option 2: Cloudflare Pages (Recommended — generous free tier & low latency)

1. Push this repository to your GitHub account.
2. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, and select this repo.
3. Set build options:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**. Cloudflare automatically activates `functions/api/fish/[[path]].ts` as the same-origin edge proxy.

---

## Key Features

- **Living Sunlit Ocean Soundstage**
  - Multi-layer parallax canvas with water-surface caustic ripples, swaying deep-sea kelp silhouettes, and watercolor silk-finned koi swimming freely — click anywhere in the water to spawn ripples and interact with the fish.
  - A floating translucent **Voice Medallion** displays your active voice portrait; during playback, the Web Audio API `AnalyserNode` drives live concentric liquid sound rings and swimming rhythm in real time.
- **API Key Balance Check & Free-Model Detection**
  - Connects to Fish Audio wallet endpoints at zero cost to display your live API credit balance, free credit availability, and package quota.
  - Compact top dropdown cleanly separates **Free Tier (`s3-pro-free`, `s2.1-pro-free` · `$0`)** from **Paid Models (`s3-pro`, `drama-3`, `s2.1-pro`, `s2-pro`)**, with one-click live probes (showing real access status and latency in ms) plus custom model ID support.
  - If a paid model returns `402` (insufficient balance), an inline toast offers a one-click switch to `s3-pro-free`.
- **3-Column Cloud Voice Gallery**
  - Browse **Community** voices (with search and language filters), **My Voices**, local **Favorites**, or paste any 32-character `reference_id`.
  - Play zero-cost voice sample previews directly from each card.
- **Long-Script Editor & 1-Click Emotion Tags**
  - Auto-growing textarea with a one-click **Expand Sheet** mode (`Esc` to collapse) and quick clear button for comfortable long-form editing.
  - Single-row 1-click bar for all 9 native Fish Audio direction/emotion tags (`[laughing]`, `[whispering]`, `[excited]`, `[sigh]`, `[soft tone]`, `[chuckle]`, `[gasp]`, `[pause]`, `<whisper>...</whisper>`) that inserts cleanly at the cursor without losing scroll position.
  - Configurable output format (`MP3 / WAV / Opus`), MP3 bitrate (`64/128/192 kbps`), speed (`0.5x–2.0x`), volume gain, `temperature`, loudness normalization, auto-play after synthesis, and live UTF-8 byte cost estimation.
- **Offline Local Audio Vault & Preference Persistence**
  - Automatically persists your last 30 synthesized audio clips (along with text, voice, model, and custom labels) in browser **IndexedDB** so refreshing never loses your work, with one-click download and clear-all controls.
  - Remembers your selected voice, engine, audio settings, and language preference locally.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` / `⌘ + Enter` | Synthesize speech from the script editor |
| `Space` | Play / pause current audio (when focus is outside text inputs/buttons) |
| `Esc` | Close open drawers/popovers or collapse the expanded script editor |

---

## Security & Privacy

- **Zero server-side key storage**: Your Fish Audio API key stays strictly inside your browser (`localStorage` if "Remember" is checked, or in-memory only if unchecked). Requests pass over HTTPS through the same-origin proxy without logging, caching, or storing credentials.
- **Strict proxy allow-list (anti-SSRF / anti-open-relay)**: `shared/fishProxy.ts` explicitly permits only the required Fish Audio endpoints and blocks arbitrary paths, URL-encoded traversal (`%2e%2e`, `%2f`), and disallowed HTTP methods with `403`:
  - `POST /v1/tts` (capped at `256 KB` payload)
  - `GET /model`, `GET /model/:id`
  - `GET /wallet/self/api-credit`, `GET /wallet/self/package`
- **Hardened headers**: Enforces `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `X-Frame-Options: DENY`.
- **Local-only audio storage**: Synthesized audio clips live exclusively in your browser's local IndexedDB and are never uploaded to any third-party service.

---

## Local Development & Testing

Requirements: Node.js 18+

```bash
# Install dependencies
npm install

# Start local dev server (built-in /api/fish proxy)
npm run dev

# Type-check
npm run typecheck

# Run unit tests
npm test

# Production build
npm run build
```

---

## Project Structure

```text
fish-tts-web/
├── api/fish/[...path].ts          # Vercel Edge same-origin proxy
├── functions/api/fish/[[path]].ts # Cloudflare Pages Function proxy
├── shared/fishProxy.ts            # Shared proxy core (allow-list, body cap, headers)
├── src/
│   ├── components/
│   │   ├── AquariumCanvas.tsx     # Multi-layer sunlit ocean & audio-reactive fish canvas
│   │   ├── VoiceMedallion.tsx     # Centerpiece floating voice orb
│   │   ├── TopBar.tsx             # Floating pill bar (model dropdown, voice, history, key)
│   │   ├── ComposerDock.tsx       # Sea-glass script dock (emotion bar, expand sheet, knobs)
│   │   ├── FloatingPlayer.tsx     # Audio capsule player (Web Audio analyser + download)
│   │   ├── VoiceDrawer.tsx        # 3-column voice gallery drawer
│   │   └── HistoryDrawer.tsx      # Persisted audio history drawer
│   ├── lib/
│   │   ├── fishApi.ts             # Fish Audio API client
│   │   ├── models.ts              # Engine catalog, free/paid evaluation & UTF-8 cost calc
│   │   ├── promptsAndTags.ts      # Cursor tag insertion & sample scripts
│   │   ├── storage.ts             # LocalStorage key, favorites & studio preferences
│   │   └── audioVault.ts          # IndexedDB persistent local audio vault
│   └── styles/aquarium.css        # Optical sea-glass design system & responsive styles
├── vercel.json                    # Vercel build, rewrites & security headers
├── vite.config.ts                 # Vite configuration & dev proxy
└── LICENSE                        # MIT License
```

---

## License

[MIT](./LICENSE)
