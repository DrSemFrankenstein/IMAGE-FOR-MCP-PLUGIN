# MCP Icon Forge

Portfolio PWA that **optimizes PNG icons** for **ChatGPT custom MCP server** setup:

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

## Features

- **Optimize** — upload JPG/PNG/WebP/GIF, square fit, palette compression via UPNG, auto-pick largest size ≤10 KB
- **Generate** — describe an icon; Gemini returns an image, then auto-optimize for MCP limits
- **Trace to SVG** — ImageTracer-based vector export for other uses
- **Legal gate** — Privacy + Disclaimer on first visit (pattern from [Simon AI Image Kitchen](../AI%20Image%20Kitchen))
- **Security** — no backend; API keys in session memory only; CSP meta tag

## Stack

React 19, Vite, TypeScript, `vite-plugin-pwa`, `upng-js`, `imagetracerjs`, `lucide-react` (`WandSparkles`, ISC)

## License

MIT for this repo — see [LICENSE](./LICENSE), [PRIVACY.md](./PRIVACY.md), [DISCLAIMER.md](./DISCLAIMER.md), [SECURITY.md](./SECURITY.md). Third-party licenses: [THIRD_PARTY.md](./THIRD_PARTY.md).