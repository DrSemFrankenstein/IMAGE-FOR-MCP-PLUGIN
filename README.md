# MCP Icon Forge

**MCP Icon Forge** helps you **prepare an icon for a custom MCP connector** in ChatGPT — the image you upload when you add or edit a **custom MCP server** (MCP plugin) in Settings → Connectors.

You bring any logo, screenshot, or AI draft; the app **crops to a square**, shows a **live file-size estimate**, and exports a **PNG** that matches ChatGPT’s upload rules. No paid backend: processing runs in your browser.

ChatGPT’s icon field expects:

- **PNG only** (for upload)
- **Best at 256×256 px or larger**
- **Max file size 10 KB**

Also: optional **SVG trace** (not for MCP upload) and **Gemini BYOK** icon generation.

## Live demo

**https://drsemfrankenstein.github.io/IMAGE-FOR-MCP-PLUGIN/**

Deploy notes: [GITHUB_PUBLISH.md](./GITHUB_PUBLISH.md). Local dev:

```bash
npm install
npm run dev
```

<p align="center">
  <img src="public/logo-source.png" alt="MCP Icon Forge logo — sticky note with MCP plug icon" width="160" />
</p>

<p align="center">
  <img src="docs/screenshots/optimize-upload.png" alt="MCP Icon Forge — ChatGPT icon requirements, upload, and export settings" width="320" />
</p>

## Screenshots

| Requirements & upload | Crop with live KB estimate | Download MCP PNG |
| --- | --- | --- |
| ![Optimize home screen](docs/screenshots/optimize-upload.png) | ![Square crop and size estimate](docs/screenshots/optimize-crop.png) | ![Optimized PNG result under 10 KB](docs/screenshots/optimize-download.png) |

## Features

- **Optimize** — upload, **square crop**, live **≤10 KB** estimate, palette compression (UPNG)
- **Generate** — Gemini BYOK draft icon, then crop and export on Optimize
- **Trace to SVG** — optional vector export (not for ChatGPT MCP upload)
- **Legal gate** — Privacy + Disclaimer on first visit
- **Security** — no backend; API keys in session memory only; CSP meta tag

## Stack

React 19, Vite, TypeScript, `vite-plugin-pwa`, `upng-js`, `imagetracerjs`, `react-easy-crop`, `lucide-react` (`WandSparkles`, ISC)

## License

MIT for this repo — see [LICENSE](./LICENSE), [PRIVACY.md](./PRIVACY.md), [DISCLAIMER.md](./DISCLAIMER.md), [SECURITY.md](./SECURITY.md). Third-party licenses: [THIRD_PARTY.md](./THIRD_PARTY.md).