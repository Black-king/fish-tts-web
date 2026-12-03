# Fish Audio Studio · 海洋声场

简体中文 | [English](./README.en.md)

> 为 [Fish Audio](https://fish.audio) API 打造的沉浸式海洋声场语音合成工作台。  
> 全屏多景深阳光海域画布 · 免费/付费引擎检测 · 云端音色画廊 · 实时声波律动 · 本地持久化音频库 · 开箱即用的 Vercel & Cloudflare Pages 双平台边缘代理。

<p>
  <img alt="React 19" height="20" src="https://img.shields.io/badge/React-19-128c88?style=flat-square" />
  <img alt="Vite 6" height="20" src="https://img.shields.io/badge/Vite-6-0d6c7d?style=flat-square" />
  <img alt="TypeScript Strict" height="20" src="https://img.shields.io/badge/TypeScript-Strict-154d69?style=flat-square" />
  <img alt="MIT License" height="20" src="https://img.shields.io/badge/License-MIT-0f8a75?style=flat-square" />
</p>

---

## 一键部署 (One-Click Deploy)

由于 Fish Audio 核心合成接口 `POST /v1/tts` 不允许浏览器直接跨域调用（CORS），本项目内置了零配置的同源边缘代理层，**无需准备额外服务器或填写环境变量**，用户打开网页后在右上角填入自己的 Fish Audio API Key 即可直接使用。

### 方式一：Vercel 一键部署（最快，约 1 分钟上线）

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_USERNAME%2Ffish-tts-web&project-name=fish-tts-web&repository-name=fish-tts-web">
    <img alt="Deploy with Vercel" height="32" src="https://vercel.com/button" />
  </a>
</p>

> 💡 **提示**：上传到你自己的 GitHub 仓库后，请将上方链接中的 `YOUR_USERNAME/fish-tts-web` 替换为你自己的 GitHub 仓库地址，他人即可直接一键复刻部署。

手动导入步骤：
1. 登录 [Vercel](https://vercel.com/) → **Add New Project** → 导入本 GitHub 仓库。
2. 保持默认配置（项目已自带 `vercel.json` 和 `api/fish/[...path].ts` Edge 函数），点击 **Deploy** 即可完成上线。

### 方式二：Cloudflare Pages 部署（推荐，免费额度高、节点延迟低）

1. 将本仓库推送到你的 GitHub。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择本仓库。
3. 填写构建配置：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. 点击 **Save and Deploy**。Cloudflare 会自动识别 `functions/api/fish/[[path]].ts` 作为同源边缘代理函数。

---

## 核心功能

- **沉浸式动态海洋声场舞台**
  - 多景深阳光海域画布（水面波光焦散、底部海草与远景礁石剪影、远近分层柔光纱尾游鱼与气泡），点击水面可与游鱼互动。
  - 中央悬浮「声音水珠」实时展示当前音色封面，播放语音时通过 Web Audio API `AnalyserNode` 驱动同心液态声波光环与游鱼节奏律动。
- **API Key 余额检测 & 免费模型识别**
  - 连接 Key 后零消耗拉取账户 API 余额、免费赠金状态与套餐余量。
  - 顶部下拉菜单清晰区分 **免费海域（`s3-pro-free`、`s2.1-pro-free` · `$0`）** 与 **付费深海（`s3-pro`、`drama-3`、`s2.1-pro`、`s2-pro`）**，支持一键发送极短探针实测真实权限与延迟（ms），并支持自定义新引擎 ID。
  - 若使用付费引擎触发 402 余额不足，浮层会提示一键切换到免费档 `s3-pro-free`。
- **参考音色 3 列画廊**
  - 支持浏览**社区精选**（默认中文优先，支持中文 / 全部 / EN / 日本語筛选与关键词检索）、**我的音色**、**本地收藏**，或直接粘贴任意 32 位 `reference_id`。
  - 支持零消耗原声样本试听与快速切换。
- **长文案编辑 & 一键情绪标签**
  - 输入区随文案长度自动平滑增高，支持右上角一键展开「大稿纸」沉浸编辑长文（`Esc` 收起）与一键清空。
  - 顶部平铺 9 个 Fish Audio 原生情绪/语气标签（`[laughing]`、`[whispering]`、`[excited]`、`[sigh]`、`[soft tone]`、`[chuckle]`、`[gasp]`、`[pause]`、`<whisper>...</whisper>`），光标处一步插入不跳滚动条。
  - 支持 `MP3 / WAV / Opus` 格式、MP3 码率（`64/128/192 kbps`）、语速（`0.5x–2.0x`）、音量增益、随机度 `temperature`、响度归一化与合成后自动播放开关，实时按 UTF-8 字节估算费用。
- **离线本地音频库 & 偏好记忆**
  - 通过浏览器原生 **IndexedDB** 自动持久化最近 30 条合成音频（含文案、音色、模型与重命名），刷新或重开浏览器依然可重听与下载，并支持一键清空。
  - 自动记住你上次使用的音色、模型、音频参数与语种偏好。

---

## 快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `Ctrl + Enter` / `⌘ + Enter` | 在文案框内快速发起语音合成 |
| `Space`（空格） | 光标不在输入框或按钮上时，快速播放 / 暂停当前语音 |
| `Esc` | 关闭打开的抽屉、浮层或收起「大稿纸」模式 |

---

## 安全与隐私设计

- **API Key 绝不落盘服务器**：你的 Fish Audio API Key 仅存储在你自己的浏览器中（勾选「记住在本机」存 `localStorage`，取消勾选仅存当前内存），请求时通过 HTTPS 经由同源代理透明转发至 `https://api.fish.audio`，代理函数不记录、不缓存、不打印任何密钥。
- **严格白名单防 SSRF / 开放代理**：边缘代理（`shared/fishProxy.ts`）仅允许以下明确白名单路径与方法，其余任意路径、URL 编码路径穿越（`%2e%2e`）与非法方法均在边缘层直接返回 `403`：
  - `POST /v1/tts`（限制单次请求体最大 `256 KB`）
  - `GET /model`、`GET /model/:id`
  - `GET /wallet/self/api-credit`、`GET /wallet/self/package`
- **响应安全头**：禁用代理响应缓存（`Cache-Control: no-store`），配置 `X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`X-Frame-Options: DENY`。
- **音频数据纯本地留存**：历史音频仅存于你本机浏览器的 IndexedDB，不会上传到任何第三方存储。

---

## 本地开发与测试

环境要求：Node.js 18+

```bash
# 安装依赖
npm install

# 启动本地开发服务器（内置 /api/fish 代理）
npm run dev

# 类型检查
npm run typecheck

# 运行全部单元测试
npm test

# 生产构建
npm run build
```

---

## 项目目录结构

```text
fish-tts-web/
├── api/fish/[...path].ts          # Vercel Edge 同源代理入口
├── functions/api/fish/[[path]].ts # Cloudflare Pages Function 代理入口
├── shared/fishProxy.ts            # 共用边缘代理核心（白名单 + 请求体限额 + 安全头）
├── src/
│   ├── components/
│   │   ├── AquariumCanvas.tsx     # 多景深动态海洋与音频共振游鱼画布
│   │   ├── VoiceMedallion.tsx     # 中央悬浮声音水珠主角
│   │   ├── TopBar.tsx             # 顶部极简胶囊栏（模型下拉、音色、记录、Key）
│   │   ├── ComposerDock.tsx       # 悬浮海玻璃输入坞（情绪条、大稿纸、音频参数）
│   │   ├── FloatingPlayer.tsx     # 悬浮胶囊播放器（Web Audio 频谱对接 + 下载）
│   │   ├── VoiceDrawer.tsx        # 3 列参考音色画廊抽屉
│   │   └── HistoryDrawer.tsx      # 本地持久化声音记录抽屉
│   ├── lib/
│   │   ├── fishApi.ts             # Fish Audio 接口封装
│   │   ├── models.ts              # 引擎目录、免费状态判定与 UTF-8 计费估算
│   │   ├── promptsAndTags.ts      # 情绪标签光标插入与试音文案
│   │   ├── storage.ts             # API Key、收藏音色与偏好持久化
│   │   └── audioVault.ts          # IndexedDB 本地音频持久化库
│   └── styles/aquarium.css        # 海玻璃材质与全站响应式样式
├── vercel.json                    # Vercel 构建、路由重写与安全响应头
├── vite.config.ts                 # Vite 配置与本地代理
└── LICENSE                        # MIT 开源协议
```

---

## License

[MIT](./LICENSE)
