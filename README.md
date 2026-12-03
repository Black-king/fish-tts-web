<div align="center">
  <img src="./docs/logo.svg" width="84" height="84" alt="Fish Audio Studio Logo" />
  <h1>Fish Audio Studio · 海洋声场</h1>
  <p>
    适用 <a href="https://fish.audio">Fish Audio</a> API 的沉浸式海洋声场语音合成工作台
  </p>

  <p>
    <strong>简体中文</strong> · <a href="./README.en.md">English</a>
  </p>

  <p>
    <img alt="React 19" height="20" src="https://img.shields.io/badge/React-19-128c88?style=flat-square&logo=react&logoColor=white" />
    <img alt="Vite 6" height="20" src="https://img.shields.io/badge/Vite-6-0d6c7d?style=flat-square&logo=vite&logoColor=white" />
    <img alt="TypeScript Strict" height="20" src="https://img.shields.io/badge/TypeScript-Strict-154d69?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="Vitest" height="20" src="https://img.shields.io/badge/Tests-24%20Passed-0f8a75?style=flat-square&logo=vitest&logoColor=white" />
    <img alt="MIT License" height="20" src="https://img.shields.io/badge/License-MIT-0b4f6c?style=flat-square" />
  </p>

  <p>
    <a href="#-一键部署">一键部署</a> ·
    <a href="#-核心功能">核心功能</a> ·
    <a href="#-支持引擎">支持引擎</a> ·
    <a href="#-安全与隐私架构">安全隐私</a> ·
    <a href="#-本地开发">本地开发</a>
  </p>

  <p>
    <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_USERNAME%2Ffish-tts-web&project-name=fish-tts-web&repository-name=fish-tts-web">
      <img alt="Deploy with Vercel" height="32" src="https://vercel.com/button" />
    </a>
    &nbsp;
    <a href="#cloudflare-pages-部署">
      <img alt="Deploy to Cloudflare Pages" height="32" src="https://img.shields.io/badge/Cloudflare_Pages-Ready-128c88?style=for-the-badge&logo=cloudflarepages&logoColor=white" />
    </a>
  </p>

  <br />

  <img src="./docs/preview.png" alt="Fish Audio Studio 实机界面预览" width="100%" />
</div>

<br />

## ✨ 核心功能

| 模块 | 体验亮点 |
| :--- | :--- |
| **🌊 动态海洋声场舞台** | 多景深阳光海域画布（水面波光焦散、海底摇曳海草、远近分层游动的柔光锦鲤与上升气泡），点击水面可与游鱼互动。 |
| **🫧 声音水珠 & 实时声波** | 中央悬浮玻璃水珠直显所选音色封面；播放语音时通过 Web Audio API `AnalyserNode` 驱动同心液态声波光环实时共振。 |
| **🧭 Key 检测与免费识别** | 连接 Key 后零消耗查询账户余额、免费赠金与套餐余量；顶部下拉区分 **FREE 免费档** 与 **PRO 付费档**，支持 1 字节实测探测权限与延迟（ms）。 |
| **🎙️ 3 列参考音色画廊** | 浏览社区精选（默认中文优先，支持多语种与关键词搜索）、我的音色、本地收藏或手动 `reference_id`；应用过的手动 ID 自动持久化为卡片（支持一键切回、收藏、试听与移除，切换其他音色不丢失），全列表支持零消耗原声样本试听。 |
| **✍️ 彩色标签稿纸 & 拟声库** | 文案框支持 **4 色语义高亮**（拟声动作、情绪语气、节奏停顿、S3 局部包裹标签与手写 `[自然语言]` 自动着色）并完整保留原生 `Ctrl+Z` 撤回；顶栏 9 个高频快捷标签 + **`+ 更多`** 浮层收纳 33 个官方标签，边改文案边插标签弹窗不消失，支持一键展开大稿纸。 |
| **💾 本地持久化音频库** | 浏览器原生 **IndexedDB** 自动留存最近 30 条合成音频（含文案、音色、模型与重命名），刷新不丢，支持随时对比重听、下载与一键清空。 |

---

## 🎯 支持引擎

| 引擎 ID | 档位 | 计费参考 | 特点说明 |
| :--- | :---: | :--- | :--- |
| `s3-pro-free` | **FREE** | `$0.00`（公平使用） | **默认推荐**：旗舰免费开发版，支持 68 语言与 `[情绪]` / `<whisper>` 标签 |
| `s2.1-pro-free` | **FREE** | `$0.00`（公平使用） | 多语种稳定免费开发版，适合日常零成本测试与原型制作 |
| `s3-pro` | `PRO` | `$15 / M UTF-8 字节` | 生产旗舰版，超低延迟、高并发稳定 |
| `drama-3` | `PRO` | `$50 / M UTF-8 字节` | 叙事剧场版，擅长长文故事与强表现力情绪演绎 |
| `s2.1-pro` / `s2-pro` | `PRO` | `$15 / M UTF-8 字节` | 经典 S2 系列生产引擎，也支持在下拉框底栏手动输入未来新模型 ID |

> [!TIP]
> 勾选音频参数中的 **「合成完成后自动播放」**，配合 `Ctrl/⌘ + Enter` 合成与 `Space` 播控，连续调音试稿极为顺手。

---

## 🚀 一键部署

> [!IMPORTANT]
> Fish Audio 核心合成接口 `POST /v1/tts` 不允许浏览器直接跨域调用（CORS）。本项目内置了零配置的同源边缘代理层，**无需填写环境变量或额外部署后端**，部署上线后打开网页填入你自己的 API Key 即可使用。

### Vercel 一键部署（最快，约 1 分钟）

点击上方 **Deploy with Vercel** 按钮即可一键克隆部署（上传到你自己的仓库后，请先将 README 中 Vercel 链接里的 `YOUR_USERNAME/fish-tts-web` 替换为你自己的 GitHub 路径）。

<details>
<summary>查看 Vercel 手动导入步骤</summary>

1. 登录 [Vercel](https://vercel.com/) → **Add New Project** → 导入本 GitHub 仓库。
2. 保持默认 Vite 配置（仓库已预置 `vercel.json` 与 `api/fish/[...path].ts` Edge 函数）。
3. 点击 **Deploy** 等待约 30 秒即可上线。

</details>

### Cloudflare Pages 部署

1. 将本仓库推送到你的 GitHub。
2. 打开 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择本仓库。
3. 填写构建设置：
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
4. 点击 **Save and Deploy**，Cloudflare 会自动启用 `functions/api/fish/[[path]].ts` 同源代理。

---

## 🔒 安全与隐私架构

```mermaid
flowchart LR
    Browser["浏览器端<br/>Key 存本机 · 音频存 IndexedDB"]
    Proxy["同源边缘代理 /api/fish/*<br/>Vercel Edge / CF Pages · 白名单校验"]
    Fish["https://api.fish.audio<br/>/v1/tts · /model · /wallet/self/*"]

    Browser -- "HTTPS · Bearer Key 透传" --> Proxy
    Proxy -- "仅放行白名单路径 · 不落盘不打日志" --> Fish
    Fish -- "二进制音频流 / JSON" --> Proxy
    Proxy --> Browser
```

- **密钥零落盘**：API Key 仅留在用户本机浏览器（勾选「记住在本机」存 `localStorage`，不勾选仅存内存），边缘代理纯透传不记录、不缓存。
- **白名单防 SSRF / 开放代理**：[shared/fishProxy.ts](./shared/fishProxy.ts) 仅放行 `POST /v1/tts`（限体 `256 KB`）、`GET /model`、`GET /model/:id`、`GET /wallet/self/api-credit`、`GET /wallet/self/package`，拦截任意编码穿越（`%2e%2e`、`%2f`）与越权方法。
- **安全响应头**：默认启用 `Cache-Control: no-store`、`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer` 与 `X-Frame-Options: DENY`。

---

## ⌨️ 快捷键

| 快捷键 | 说明 |
| :---: | :--- |
| `Ctrl + Enter` / `⌘ + Enter` | 在稿纸中快速发起语音合成 |
| `Space` | 光标不在输入框或按钮上时，快速播放 / 暂停当前语音 |
| `Esc` | 关闭抽屉 / 参数浮层，或收起「大稿纸」编辑模式 |

---

## 💻 本地开发

环境要求：`Node.js 18+`

```bash
npm install      # 安装依赖
npm run dev      # 启动本地开发服务器（内置 /api/fish 同源代理）
npm run typecheck # TypeScript 严格类型检查
npm test         # 运行全部 24 项 Vitest 单元测试
npm run build    # 生产构建
```

<details>
<summary>📂 展开查看项目目录结构</summary>

```text
fish-tts-web/
├── api/fish/[...path].ts          # Vercel Edge 同源代理入口
├── functions/api/fish/[[path]].ts # Cloudflare Pages Function 代理入口
├── shared/fishProxy.ts            # 共用边缘代理核心（白名单 + 限体 + 安全头）
├── docs/                          # README 视觉资产（logo.svg / preview.png）
├── src/
│   ├── components/
│   │   ├── AquariumCanvas.tsx     # 多景深阳光海域与音频共振游鱼画布
│   │   ├── VoiceMedallion.tsx     # 中央悬浮声音水珠主角
│   │   ├── TopBar.tsx             # 顶部胶囊栏（模型下拉、音色、记录、Key）
│   │   ├── ComposerDock.tsx       # 海玻璃输入坞（情绪条、大稿纸、音频参数）
│   │   ├── FloatingPlayer.tsx     # 悬浮胶囊播放器（Web Audio 频谱 + 下载）
│   │   ├── VoiceDrawer.tsx        # 3 列参考音色画廊抽屉
│   │   └── HistoryDrawer.tsx      # IndexedDB 声音记录抽屉
│   ├── lib/
│   │   ├── fishApi.ts             # Fish Audio API 客户端
│   │   ├── models.ts              # 引擎目录、免费判定与 UTF-8 计费估算
│   │   ├── promptsAndTags.ts      # 33 个拟声/情绪标签库、高亮分词与试音文案
│   │   ├── storage.ts             # API Key、收藏音色、手动 ID 列表与偏好持久化
│   │   └── audioVault.ts          # IndexedDB 本地音频持久化库
│   └── styles/aquarium.css        # 海玻璃材质与全站响应式样式
├── vercel.json                    # Vercel 构建、路由重写与安全响应头
├── vite.config.ts                 # Vite 配置与本地代理
└── LICENSE                        # MIT 开源协议
```

</details>

---

## 📄 License

本项目基于 [MIT License](./LICENSE) 开源。
